/* Server-only: reads the real signup count. Returns null when it cannot be read, so nothing made up is ever shown */

import type { WaitlistConfig } from "./handleWaitlist";

export async function getWaitlistCount(
  config: WaitlistConfig,
  send: typeof fetch = fetch
): Promise<number | null> {
  if (!config.url || !config.key) return null;

  const headers: Record<string, string> = {
    apikey: config.key,
    "Content-Type": "application/json",
  };
  if (config.key.startsWith("eyJ")) {
    headers.Authorization = `Bearer ${config.key}`;
  }

  try {
    const response = await send(
      `${config.url.replace(/\/+$/, "")}/rest/v1/rpc/waitlist_count`,
      { method: "POST", headers, body: "{}", cache: "no-store" }
    );
    if (!response.ok) {
      console.error("waitlist count failed with status", response.status);
      return null;
    }
    const value: unknown = await response.json();
    return typeof value === "number" && Number.isInteger(value) && value >= 0
      ? value
      : null;
  } catch (error) {
    console.error("waitlist count failed", error);
    return null;
  }
}
