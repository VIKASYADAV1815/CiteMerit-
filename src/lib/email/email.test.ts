import { describe, expect, it, vi } from "vitest";
import { assetUrl, escapeHtml } from "./layout";
import { FROM, sendEmail } from "./send";
import { firstPurchaseWelcome, signInLink, waitlistWelcome } from "./templates";

describe("email templates", () => {
  it("welcomes a waitlist signup and escapes what they typed", () => {
    const email = waitlistWelcome(`<script>alert(1)</script>.com`, { name: "Vikash <b>" });
    expect(email.subject).toBe("Thank you, Vikash — you're on the CiteMerit waitlist");
    expect(email.html).toContain("Thank you, Vikash");
    expect(email.html).toContain("you&#39;re on the list.");
    expect(email.html).not.toContain("<script>");
    expect(email.html).toContain("&lt;script&gt;");
    expect(email.text).toContain("<script>alert(1)</script>.com");
    expect(email.html).toContain("flow-diagram.png");
    expect(email.html).toContain("founder-signature.png");
  });

  it("handles waitlist signup without a site or name cleanly", () => {
    const email = waitlistWelcome("  ");
    expect(email.subject).toBe("You're on the CiteMerit waitlist");
    expect(email.html).toContain("Thank you — you&#39;re on the list.");
    expect(email.html).not.toContain("We noted your site");
    expect(email.html).not.toContain("Site queued");
  });

  it("renders a personalized Pro subscription email with distinct visuals", () => {
    const email = firstPurchaseWelcome("Pro", { name: "Vikash Yadav" });
    expect(email.subject).toBe("Thank you, Vikash — CiteMerit Pro is live");
    expect(email.html).toContain("Thank you, Vikash — Pro is active.");
    expect(email.html).toContain("feature-updates.png");
    expect(email.html).toContain("feature-actions.png");
    expect(email.html).toContain("feature-engines.png");
    expect(email.html).toContain("founder-signature.png");
  });

  it("uses the Supabase placeholders for the sign-in link by default and supports names", () => {
    const email = signInLink();
    expect(email.html).toContain('href="{{ .RedirectTo }}&amp;token_hash={{ .TokenHash }}&amp;type=email"');
    expect(email.text).toContain("{{ .RedirectTo }}&token_hash={{ .TokenHash }}&type=email");
    expect(email.html).toContain("Welcome to CiteMerit.");

    const named = signInLink("https://www.citemerit.com/auth/callback", { name: "Vikash" });
    expect(named.subject).toBe("Welcome to CiteMerit, Vikash — your sign-in link");
    expect(named.html).toContain("Welcome to CiteMerit, Vikash.");
    expect(named.html).toContain("founder-signature.png");
  });

  it("loads images from the live site unless told otherwise, including CID inline refs", () => {
    expect(signInLink("https://x").html).toContain("https://www.citemerit.com/email/logo.png");
    expect(signInLink("https://x", { assetBase: "./img" }).html).toContain('src="./img/dither-banner.png"');
    expect(signInLink("https://x", { assetBase: "cid:" }).html).toContain('src="cid:flow-diagram"');
    expect(assetUrl("cid:", "founder-signature.png")).toBe("cid:founder-signature");
  });

  it("escapes every special character", () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe("&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;");
  });
});

describe("sendEmail", () => {
  const email = waitlistWelcome("startup.io", { name: "Vikash" });

  it("sends through Resend with a reply-to of support and forwards attachments", async () => {
    const send = vi.fn(async () => Response.json({ id: "1" }));
    const attachments = [{ filename: "logo.png", content: "AA==", content_id: "logo", content_type: "image/png" }];
    expect(await sendEmail("a@b.io", email, { key: "re_test", send, attachments })).toBe(true);
    const [url, init] = send.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.resend.com/emails");
    const body = JSON.parse(init.body as string);
    expect(body).toMatchObject({
      from: FROM,
      to: ["a@b.io"],
      reply_to: "support@citemerit.com",
      subject: email.subject,
      attachments,
    });
  });

  it("returns false instead of throwing when the key is missing or Resend fails", async () => {
    const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await sendEmail("a@b.io", email, { key: "" })).toBe(false);
    expect(await sendEmail("a@b.io", email, { key: "k", send: vi.fn(async () => new Response("bad", { status: 422 })) })).toBe(false);
    expect(await sendEmail("a@b.io", email, { key: "k", send: vi.fn(async () => { throw new Error("offline"); }) })).toBe(false);
    quiet.mockRestore();
  });
});
