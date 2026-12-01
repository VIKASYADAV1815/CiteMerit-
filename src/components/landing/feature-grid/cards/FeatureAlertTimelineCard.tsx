"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";

const ALERT_CHANNELS = [
  {
    id: "email",
    name: "Weekly Email",
    detail: "Top 3 actions + changes",
    toast: "Example: weekly plan ready",
  },
  {
    id: "slack",
    name: "Slack",
    detail: "Weekly updates in Slack",
    toast: "Slack updates are coming soon",
  },
  {
    id: "telegram",
    name: "Telegram",
    detail: "Weekly updates in Telegram",
    toast: "Telegram updates are coming soon",
  },
] as const;

type ChannelId = (typeof ALERT_CHANNELS)[number]["id"];

function SlackIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <path
        fill="#E01E5A"
        d="M6 15a2 2 0 1 1-2-2h2v2zm1 0a2 2 0 1 1 4 0v5a2 2 0 1 1-4 0v-5z"
      />
      <path
        fill="#36C5F0"
        d="M9 6a2 2 0 1 1 2-2v2H9zm0 1a2 2 0 1 1 0 4H4a2 2 0 1 1 0-4h5z"
      />
      <path
        fill="#2EB67D"
        d="M18 9a2 2 0 1 1 2 2h-2V9zm-1 0a2 2 0 1 1-4 0V4a2 2 0 1 1 4 0v5z"
      />
      <path
        fill="#ECB22E"
        d="M15 18a2 2 0 1 1-2 2v-2h2zm0-1a2 2 0 1 1 0-4h5a2 2 0 1 1 0 4h-5z"
      />
    </svg>
  );
}

function TelegramIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <circle cx="12" cy="12" r="11" fill="#229ED9" />
      <path
        fill="#ffffff"
        d="M16.9 7.6 15 16.4c-.15.65-.54.8-1.1.5l-3-2.2-1.45 1.4c-.16.16-.3.3-.62.3l.22-3.08 5.6-5.06c.24-.22-.05-.34-.38-.12l-6.92 4.36-2.98-.93c-.65-.2-.66-.65.14-.96l11.65-4.5c.54-.2 1.01.13.74 1.49z"
      />
    </svg>
  );
}

function MailIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
      <rect x="2" y="4" width="20" height="16" rx="4" fill="#3b82f6" />
      <path
        d="M5.5 8.2 12 12.8l6.5-4.6"
        fill="none"
        stroke="#ffffff"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function FeatureAlertTimelineCard() {
  const [enabled, setEnabled] = useState<Record<ChannelId, boolean>>({
    slack: false,
    telegram: false,
    email: true,
  });
  const [lastTouched, setLastTouched] = useState<ChannelId>("email");

  const activeToast =
    ALERT_CHANNELS.find((c) => c.id === lastTouched) ?? ALERT_CHANNELS[0];

  /* Only email is planned for V1; the other channels are not switchable yet */
  const handleToggle = (id: ChannelId) => {
    if (id !== "email") return;
    setEnabled((prev) => ({ ...prev, [id]: !prev[id] }));
    setLastTouched(id);
  };

  return (
    <article className="group flex flex-col justify-between rounded-[20px] bg-[#e4e5e9] p-1 transition-colors duration-200 hover:bg-[#d6d8df]">
      {/* TOP: Pure White Stage — Calm Apple Control-Center Alert Routing Panel + Live Delivery Pill */}
      <div className="relative flex h-[244px] flex-col justify-between overflow-hidden rounded-[16px] bg-white p-4">
        {/* Top Live Delivery Pill (Dynamic-Island inspired calm toast) */}
        <div className="flex items-center justify-between gap-2 rounded-[11px] bg-[#f3f4f7] px-3 py-2">
          <div className="flex min-w-0 items-center gap-2">
            <span className="grid h-5 w-5 shrink-0 place-items-center">
              {lastTouched === "slack" ? (
                <SlackIcon />
              ) : lastTouched === "telegram" ? (
                <TelegramIcon />
              ) : (
                <MailIcon />
              )}
            </span>
            <AnimatePresence mode="wait">
              <motion.span
                key={`${lastTouched}-${String(enabled[lastTouched])}`}
                initial={{ opacity: 0, y: 2 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -2 }}
                transition={{ duration: 0.16 }}
                className="truncate text-[10.5px] font-medium text-[#141416]"
              >
                {activeToast.id === "email" && !enabled.email
                  ? "Weekly email paused"
                  : activeToast.toast}
              </motion.span>
            </AnimatePresence>
          </div>
          <span className="shrink-0 font-mono text-[9px] text-[#15803d]">
            {enabled.email ? "Email on" : "Email off"}
          </span>
        </div>

        {/* Clean Apple Settings Grouped List with Sleek iOS Sliding Switches */}
        <div className="mt-2.5 flex-1 rounded-[14px] bg-[#f6f7fa] p-2">
          <div className="divide-y divide-black/[0.05] overflow-hidden rounded-[11px] bg-white">
            {ALERT_CHANNELS.map((ch) => {
              const isOn = enabled[ch.id];
              return (
                <div
                  key={ch.id}
                  onMouseEnter={() => setLastTouched(ch.id)}
                  className="flex items-center gap-2.5 px-3 py-2.5"
                >
                  <span className="grid h-7 w-7 shrink-0 place-items-center rounded-[8px] bg-[#f4f5f8]">
                    {ch.id === "slack" ? (
                      <SlackIcon />
                    ) : ch.id === "telegram" ? (
                      <TelegramIcon />
                    ) : (
                      <MailIcon />
                    )}
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="text-[11.5px] font-medium leading-tight text-[#141416]">
                      {ch.name}
                    </div>
                    <div className="mt-0.5 truncate text-[9.5px] font-normal text-black/45">
                      {ch.detail}
                    </div>
                  </div>

                  {ch.id !== "email" && (
                    <span className="shrink-0 rounded-[5px] bg-[#fff1eb] px-1.5 py-0.5 font-mono text-[9px] font-medium text-[#d64a17]">
                      Soon
                    </span>
                  )}

                  {/* Tactile Apple iOS Sliding Switch */}
                  <button
                    type="button"
                    role="switch"
                    disabled={ch.id !== "email"}
                    aria-checked={isOn}
                    aria-label={`Toggle ${ch.name}`}
                    onClick={() => handleToggle(ch.id)}
                    className={`relative h-[20px] w-[34px] shrink-0 rounded-full p-[2px] transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                      isOn ? "bg-[#10b981]" : "bg-black/15"
                    }`}
                  >
                    <motion.span
                      layout
                      transition={{
                        type: "spring",
                        stiffness: 500,
                        damping: 32,
                      }}
                      className={`block h-[16px] w-[16px] rounded-full bg-white shadow-sm ${
                        isOn ? "ml-auto" : "ml-0"
                      }`}
                    />
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* BOTTOM: Original Soft Gray Caption Tray — Medium Heading + Thin Small Subheading */}
      <div className="px-3 pb-3 pt-3">
        <h3 className="text-[15px] font-medium leading-[1.25] tracking-[-0.02em] text-[#141416]">
          Updates without the dashboard
        </h3>
        <p className="mt-1 text-[12px] font-light leading-[1.5] text-black/45">
          A weekly email with your top actions and what changed.
          Slack and Telegram are coming soon.
        </p>
      </div>
    </article>
  );
}
