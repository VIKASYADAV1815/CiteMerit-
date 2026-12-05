import type { RenderedEmail } from "./templates";
import { SUPPORT_EMAIL } from "./layout";

export const FROM = "CiteMerit <hello@citemerit.com>";

export interface EmailAttachment {
  filename: string;
  content: string;
  content_id?: string;
  content_type?: string;
}

/* Sends through the Resend API. Returns false (and logs) instead of throwing, so a mail problem
   never breaks the action that triggered it. */
export async function sendEmail(
  to: string,
  email: RenderedEmail,
  {
    key = process.env.RESEND_API_KEY,
    send = fetch,
    headers,
    attachments,
  }: {
    key?: string;
    send?: typeof fetch;
    headers?: Record<string, string>;
    attachments?: EmailAttachment[];
  } = {}
): Promise<boolean> {
  if (!key) {
    console.error("email not sent: RESEND_API_KEY is not set");
    return false;
  }
  try {
    const response = await send("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: FROM,
        to: [to],
        reply_to: SUPPORT_EMAIL,
        subject: email.subject,
        html: email.html,
        text: email.text,
        ...(headers ? { headers } : {}),
        ...(attachments?.length ? { attachments } : {}),
      }),
    });
    if (!response.ok) {
      console.error("email not sent: Resend", response.status, (await response.text()).slice(0, 200));
      return false;
    }
    return true;
  } catch (error) {
    console.error("email not sent", error instanceof Error ? error.message : error);
    return false;
  }
}
