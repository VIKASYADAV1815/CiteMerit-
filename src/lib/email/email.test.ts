import { describe, expect, it, vi } from "vitest";
import { escapeHtml } from "./layout";
import { FROM, sendEmail } from "./send";
import { signInLink, waitlistWelcome } from "./templates";

describe("email templates", () => {
  it("welcomes a waitlist signup and escapes what they typed", () => {
    const email = waitlistWelcome(`<script>alert(1)</script>.com`);
    expect(email.subject).toBe("You're on the CiteMerit waitlist");
    expect(email.html).toContain("You&#39;re on the list.");
    expect(email.html).not.toContain("<script>");
    expect(email.html).toContain("&lt;script&gt;");
    expect(email.text).toContain("<script>alert(1)</script>.com");
  });

  it("leaves out the site line when no site was given", () => {
    expect(waitlistWelcome("  ").html).not.toContain("We noted your site");
  });

  it("uses the Supabase placeholders for the sign-in link by default", () => {
    const email = signInLink();
    expect(email.html).toContain('href="{{ .RedirectTo }}&amp;token_hash={{ .TokenHash }}&amp;type=email"');
    expect(email.text).toContain("{{ .RedirectTo }}&token_hash={{ .TokenHash }}&type=email");
  });

  it("loads images from the live site unless told otherwise", () => {
    expect(signInLink("https://x").html).toContain("https://www.citemerit.com/email/logo.png");
    expect(signInLink("https://x", { assetBase: "./img" }).html).toContain('src="./img/dither-banner.png"');
  });

  it("escapes every special character", () => {
    expect(escapeHtml(`<a href="x">'&'</a>`)).toBe("&lt;a href=&quot;x&quot;&gt;&#39;&amp;&#39;&lt;/a&gt;");
  });
});

describe("sendEmail", () => {
  const email = waitlistWelcome("startup.io");

  it("sends through Resend with a reply-to of support", async () => {
    const send = vi.fn(async () => Response.json({ id: "1" }));
    expect(await sendEmail("a@b.io", email, { key: "re_test", send })).toBe(true);
    const [url, init] = send.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://api.resend.com/emails");
    const body = JSON.parse(init.body as string);
    expect(body).toMatchObject({ from: FROM, to: ["a@b.io"], reply_to: "support@citemerit.com", subject: email.subject });
  });

  it("returns false instead of throwing when the key is missing or Resend fails", async () => {
    const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await sendEmail("a@b.io", email, { key: "" })).toBe(false);
    expect(await sendEmail("a@b.io", email, { key: "k", send: vi.fn(async () => new Response("bad", { status: 422 })) })).toBe(false);
    expect(await sendEmail("a@b.io", email, { key: "k", send: vi.fn(async () => { throw new Error("offline"); }) })).toBe(false);
    quiet.mockRestore();
  });
});
