import type { NextRequest } from "next/server";
import { createAdminClient } from "@/lib/supabase/server";
import { verifyUnsubscribe } from "@/lib/weekly/unsubscribe";

export const dynamic = "force-dynamic";

/* One-click unsubscribe from the weekly email. GET shows a confirm button (link scanners in
   mail apps open links on their own, so a GET must not change anything); POST does the change.
   POST also serves the List-Unsubscribe-Post header that Gmail and others send. */

const page = (title: string, body: string) =>
  new Response(
    `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="robots" content="noindex"><title>${title}</title>
<style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#fbfbfc;font-family:-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;color:#141416}main{max-width:420px;padding:32px}h1{font-size:24px;font-weight:500;letter-spacing:-0.02em;margin:0 0 10px}p{font-size:15px;line-height:1.6;color:#5c5c63;margin:0 0 18px}button{border:0;border-radius:11px;padding:12px 18px;font-size:15px;color:#fff;background:linear-gradient(#ec6c3d,#c94b1f);cursor:pointer}a{color:#141416}</style></head>
<body><main><h1>${title}</h1>${body}</main></body></html>`,
    { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } }
  );

const params = (request: NextRequest) => ({
  workspace: request.nextUrl.searchParams.get("w") ?? "",
  token: request.nextUrl.searchParams.get("t") ?? "",
});

export async function GET(request: NextRequest) {
  const { workspace, token } = params(request);
  if (!verifyUnsubscribe(workspace, token, process.env.CRON_SECRET)) {
    return page("Link not valid", `<p>This unsubscribe link is broken or old. Write to support@citemerit.com and we will stop the email for you.</p>`);
  }
  const action = `/api/email/unsubscribe?w=${encodeURIComponent(workspace)}&t=${encodeURIComponent(token)}`;
  return page(
    "Stop the weekly email?",
    `<p>You will no longer get the Monday summary for this workspace. You can switch it back on in Settings.</p><form method="post" action="${action}"><button type="submit">Stop the weekly email</button></form>`
  );
}

export async function POST(request: NextRequest) {
  const { workspace, token } = params(request);
  if (!verifyUnsubscribe(workspace, token, process.env.CRON_SECRET)) {
    return page("Link not valid", `<p>This unsubscribe link is broken or old. Write to support@citemerit.com and we will stop the email for you.</p>`);
  }
  const { error } = await createAdminClient().from("workspaces").update({ weekly_email: false }).eq("id", workspace);
  if (error) {
    console.error("unsubscribe failed", error.message);
    return page("Something went wrong", `<p>Please try again, or write to support@citemerit.com.</p>`);
  }
  return page("Done", `<p>The weekly email is off. You can switch it back on any time in <a href="/dashboard/settings">Settings</a>.</p>`);
}
