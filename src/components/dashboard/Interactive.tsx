"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Pill } from "./ui";

/* Small client pieces for the dashboard. Each calls an API, then refreshes the server-rendered page. */

async function send(url: string, method: string, body?: unknown): Promise<{ ok: boolean; data: Record<string, unknown> | null }> {
  try {
    const response = await fetch(url, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    return { ok: response.ok, data: await response.json().catch(() => null) };
  } catch {
    return { ok: false, data: { error: "Could not connect." } };
  }
}

const BUTTON = "rounded-[9px] px-2.5 py-1.5 text-[11.5px] font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-50";

export function ApiButton({
  url,
  method = "POST",
  body,
  label,
  busyLabel,
  primary = false,
  goTo,
}: {
  url: string;
  method?: string;
  body?: unknown;
  label: string;
  busyLabel?: string;
  primary?: boolean;
  goTo?: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setError("");
          const result = await send(url, method, body);
          setBusy(false);
          if (!result.ok) return setError(String(result.data?.error ?? "Something went wrong."));
          if (goTo) router.push(goTo);
          else router.refresh();
        }}
        className={`${BUTTON} ${primary ? "bg-[#E85D26] text-white hover:opacity-85" : "bg-[#f2f3f6] text-[#141416] hover:bg-[#e8e9ee] dark:bg-white/10 dark:text-white dark:hover:bg-white/15"}`}
      >
        {busy ? busyLabel ?? "Working" : label}
      </button>
      {error && <span className="text-[11.5px] text-[#b8430f]">{error}</span>}
    </span>
  );
}

const ACTION_STATUSES = [
  { value: "todo", label: "To do" },
  { value: "doing", label: "Doing" },
  { value: "done", label: "Done" },
  { value: "skipped", label: "Skip" },
] as const;

export function ActionStatus({ id, status }: { id: string; status: string }) {
  const router = useRouter();
  const [current, setCurrent] = useState(status);
  const [busy, setBusy] = useState(false);
  return (
    <div className="inline-flex rounded-[10px] bg-[#f2f3f6] p-0.5 dark:bg-white/10" role="group" aria-label="Action status">
      {ACTION_STATUSES.map((s) => (
        <button
          key={s.value}
          type="button"
          disabled={busy}
          aria-pressed={current === s.value}
          onClick={async () => {
            if (current === s.value) return;
            setBusy(true);
            const result = await send(`/api/actions/${id}`, "PATCH", { status: s.value });
            setBusy(false);
            if (result.ok) {
              setCurrent(s.value);
              router.refresh();
            }
          }}
          className={`rounded-[8px] px-2.5 py-1 text-[11px] font-medium transition-colors ${
            current === s.value
              ? s.value === "done"
                ? "bg-emerald-600 text-white"
                : "bg-white text-[#141416] shadow-sm dark:bg-[#242424] dark:text-white"
              : "text-black/50 hover:text-[#141416] dark:text-white/50 dark:hover:text-white"
          }`}
        >
          {s.label}
        </button>
      ))}
    </div>
  );
}

export function DraftEditor({
  draft,
  agentPromptEnabled = false,
}: {
  draft: { id: string; title: string; body: string; status: string; kind: string };
  agentPromptEnabled?: boolean;
}) {
  const router = useRouter();
  const [title, setTitle] = useState(draft.title);
  const [body, setBody] = useState(draft.body);
  const [state, setState] = useState<"idle" | "saving" | "saved" | "copied" | "error">("idle");
  const dirty = title !== draft.title || body !== draft.body;

  const save = async (status?: string) => {
    setState("saving");
    const result = await send(`/api/drafts/${draft.id}`, "PATCH", { title, body, ...(status ? { status } : {}) });
    setState(result.ok ? "saved" : "error");
    if (result.ok) router.refresh();
  };

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <Pill tone={draft.status === "draft" ? "neutral" : "green"}>{draft.status}</Pill>
        <span className="text-[11.5px] text-black/45 dark:text-white/45">
          {state === "saving" ? "Saving" : state === "saved" ? "Saved" : state === "copied" ? "Copied" : state === "error" ? "Could not save" : dirty ? "Unsaved changes" : ""}
        </span>
      </div>
      <input
        value={title}
        maxLength={200}
        onChange={(e) => setTitle(e.target.value)}
        aria-label="Draft title"
        className="w-full rounded-[10px] bg-[#f5f6f8] px-3 py-2 text-[13.5px] font-medium text-[#141416] focus:outline-none focus:ring-2 focus:ring-[#E85D26]/20 dark:bg-white/[0.06] dark:text-white"
      />
      <textarea
        value={body}
        onChange={(e) => setBody(e.target.value)}
        rows={18}
        aria-label="Draft text"
        className="w-full resize-y rounded-[10px] bg-[#f5f6f8] px-3 py-2.5 font-mono text-[12.5px] leading-[1.6] text-[#141416] focus:outline-none focus:ring-2 focus:ring-[#E85D26]/20 dark:bg-white/[0.06] dark:text-white"
      />
      <div className="flex flex-wrap gap-2">
        <button type="button" disabled={!dirty || state === "saving"} onClick={() => save()} className={`${BUTTON} bg-[#E85D26] text-white hover:opacity-85`}>
          Save
        </button>
        <button
          type="button"
          onClick={async () => {
            await navigator.clipboard?.writeText(body).catch(() => {});
            setState("copied");
          }}
          className={`${BUTTON} bg-[#f2f3f6] text-[#141416] hover:bg-[#e8e9ee] dark:bg-white/10 dark:text-white dark:hover:bg-white/15`}
        >
          Copy text
        </button>
        {agentPromptEnabled && (
          <button
            type="button"
            onClick={async () => {
              const { buildAgentPrompt } = await import("@/lib/drafts/agentPrompt");
              await navigator.clipboard?.writeText(buildAgentPrompt(draft)).catch(() => {});
              setState("copied");
            }}
            className="rounded-[9px] border border-dashed border-[#E85D26]/50 bg-[#E85D26]/5 px-2.5 py-1.5 text-[11.5px] font-medium text-[#c94b1f] transition-colors hover:bg-[#E85D26]/10 dark:border-[#ff9a6b]/40 dark:bg-[#E85D26]/10 dark:text-[#ff9a6b]"
            title="Copies a ready-made prompt for Claude, ChatGPT or your own agent to find the contact and finish this for you"
          >
            Copy as agent prompt
          </button>
        )}
        <button
          type="button"
          onClick={() => save(draft.kind === "comparison_page" ? "published" : "sent")}
          className={`${BUTTON} bg-[#f2f3f6] text-[#141416] hover:bg-[#e8e9ee] dark:bg-white/10 dark:text-white dark:hover:bg-white/15`}
        >
          {draft.kind === "comparison_page" ? "Mark published" : "Mark sent"}
        </button>
        <button
          type="button"
          onClick={() => save("discarded")}
          className={`${BUTTON} bg-[#f2f3f6] text-rose-700 hover:bg-rose-50 dark:bg-white/10 dark:text-rose-400 dark:hover:bg-rose-950/40`}
        >
          Discard
        </button>
      </div>
    </div>
  );
}

export function NewComparisonDraft({ brandId, rivals }: { brandId: string; rivals: string[] }) {
  const [rival, setRival] = useState(rivals[0] ?? "");
  if (rivals.length === 0) return <span className="text-[12px] text-black/45 dark:text-white/45">Add competitors in Settings to draft a comparison page.</span>;
  return (
    <span className="inline-flex flex-wrap items-center gap-2">
      <select
        value={rival}
        onChange={(e) => setRival(e.target.value)}
        aria-label="Competitor"
        className="rounded-[9px] bg-[#f2f3f6] px-2.5 py-1.5 text-[12px] text-[#141416] focus:outline-none dark:bg-white/10 dark:text-white"
      >
        {rivals.map((r) => (
          <option key={r} value={r}>
            vs {r}
          </option>
        ))}
      </select>
      <ApiButton url={`/api/brands/${brandId}/drafts`} body={{ kind: "comparison_page", rival }} label="New comparison draft" busyLabel="Drafting" primary />
    </span>
  );
}

/* Starts a Dodo checkout or opens the billing portal, then sends the browser to the URL it returns. */
export function BillingButton({
  url,
  body,
  label,
  busyLabel,
  primary = false,
}: {
  url: string;
  body?: unknown;
  label: string;
  busyLabel?: string;
  primary?: boolean;
}) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  return (
    <span className="inline-flex items-center gap-2">
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          setError("");
          const result = await send(url, "POST", body);
          if (!result.ok || typeof result.data?.url !== "string") {
            setBusy(false);
            setError(String(result.data?.error ?? "Something went wrong."));
            return;
          }
          window.location.href = result.data.url;
        }}
        className={`${BUTTON} ${primary ? "bg-[#E85D26] text-white hover:opacity-85" : "bg-[#f2f3f6] text-[#141416] hover:bg-[#e8e9ee] dark:bg-white/10 dark:text-white dark:hover:bg-white/15"}`}
      >
        {busy ? busyLabel ?? "Working" : label}
      </button>
      {error && <span className="text-[11.5px] text-[#b8430f]">{error}</span>}
    </span>
  );
}

/* Permanently deletes the signed-in person's workspace. Needs the exact confirmation phrase
   typed first, so the delete button is only enabled once that matches. */
export function DeleteAccountButton({ confirmWith }: { confirmWith: string }) {
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const ready = typed.trim().toLowerCase() === confirmWith.trim().toLowerCase();

  return (
    <div className="space-y-2">
      <label className="block text-[12px] text-black/55 dark:text-white/55">
        Type <span className="font-mono font-medium text-[#141416] dark:text-white">{confirmWith}</span> to confirm
        <input
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          className="mt-1.5 block w-full max-w-[280px] rounded-[9px] border border-black/[0.1] bg-[#f7f8fb] px-2.5 py-1.5 text-[12.5px] focus:border-[#b8430f] focus:bg-white focus:outline-none"
          autoComplete="off"
        />
      </label>
      <button
        type="button"
        disabled={!ready || busy}
        onClick={async () => {
          setBusy(true);
          setError("");
          const result = await send("/api/account/delete", "POST", { confirmDomain: typed });
          if (!result.ok) {
            setBusy(false);
            setError(String(result.data?.error ?? "Something went wrong."));
            return;
          }
          window.location.href = "/";
        }}
        className="rounded-[9px] bg-[#b8430f] px-2.5 py-1.5 text-[11.5px] font-medium text-white transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-40"
      >
        {busy ? "Deleting" : "Permanently delete my account"}
      </button>
      {error && <p className="m-0 text-[11.5px] text-[#b8430f]">{error}</p>}
    </div>
  );
}
