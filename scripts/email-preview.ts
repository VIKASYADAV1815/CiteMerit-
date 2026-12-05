/*
 * npm run email:preview
 * Writes previews of every email to drafts/email-preview/ (images loaded from public/email),
 * and the Supabase sign-in template to supabase/templates/magic-link.html (images from the site).
 */
import fs from "node:fs";
import path from "node:path";
import { firstPurchaseWelcome, signInLink, waitlistWelcome } from "../src/lib/email/templates";

const previews = path.join("drafts", "email-preview");
fs.mkdirSync(previews, { recursive: true });
const local = { assetBase: "../../public/email", name: "Vikash" };

const files: [string, string][] = [
  [path.join(previews, "waitlist-welcome.html"), waitlistWelcome("snapicon.dev", local).html],
  [path.join(previews, "first-purchase-welcome.html"), firstPurchaseWelcome("Pro", local).html],
  [path.join(previews, "sign-in-link.html"), signInLink("https://www.citemerit.com/auth/callback?next=/dashboard", local).html],
  [path.join("supabase", "templates", "magic-link.html"), signInLink().html],
];

for (const [file, html] of files) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, html);
  console.log("wrote", file);
}
console.log("Supabase subject:", signInLink().subject);
