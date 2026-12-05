/*
 * npx tsx scripts/send-test-emails.ts [recipient@email.com] [Name]
 * Sends all three revamped templates (Waitlist, Pro Subscription, Signup / Sign-in) through
 * Resend with inline CID PNG attachments from public/email so every visual renders live in
 * Gmail/Apple Mail immediately, even before deploying static assets.
 */
import fs from "node:fs";
import path from "node:path";
import { sendEmail, type EmailAttachment } from "../src/lib/email/send";
import { firstPurchaseWelcome, signInLink, waitlistWelcome, type RenderedEmail } from "../src/lib/email/templates";

function loadEnvLocal() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  for (const raw of fs.readFileSync(envPath, "utf8").split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (!process.env[key]) process.env[key] = val;
  }
}

function inlineAttachmentsFor(html: string, dir: string): EmailAttachment[] {
  const cids = new Set<string>();
  for (const match of html.matchAll(/src="cid:([^"]+)"/g)) {
    cids.add(match[1]);
  }
  const attachments: EmailAttachment[] = [];
  for (const cid of cids) {
    const filename = `${cid}.png`;
    const filePath = path.join(dir, filename);
    if (!fs.existsSync(filePath)) {
      throw new Error(`Missing email asset for cid:${cid} at ${filePath}`);
    }
    attachments.push({
      filename,
      content: fs.readFileSync(filePath).toString("base64"),
      content_id: cid,
      content_type: "image/png",
    });
  }
  return attachments;
}

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

async function main() {
  loadEnvLocal();
  const to = process.argv[2] ?? "vikashyadav1815@gmail.com";
  const name = process.argv[3] ?? "Vikash";
  const key = process.env.RESEND_API_KEY;
  if (!key) {
    console.error("RESEND_API_KEY is missing in environment or .env.local");
    process.exit(1);
  }

  const assetDir = path.join(process.cwd(), "public", "email");
  const opts = { assetBase: "cid:", name };

  const batch: { label: string; email: RenderedEmail }[] = [
    { label: "Waitlist", email: waitlistWelcome("snapicon.dev", opts) },
    { label: "Pro Subscription", email: firstPurchaseWelcome("Pro", opts) },
    { label: "Signup / Sign-in", email: signInLink("https://www.citemerit.com/auth/callback?next=/dashboard", opts) },
  ];

  let allOk = true;
  for (let i = 0; i < batch.length; i++) {
    const { label, email } = batch[i];
    const attachments = inlineAttachmentsFor(email.html, assetDir);
    const ok = await sendEmail(to, email, { key, attachments });
    console.log(
      `${ok ? "SENT" : "FAILED"} [${label}] -> ${to} | subject="${email.subject}" | inlineImages=${attachments.length}`
    );
    if (!ok) allOk = false;
    if (i < batch.length - 1) await wait(1200);
  }

  if (!allOk) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
