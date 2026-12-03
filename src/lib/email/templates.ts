import { renderEmail, renderText, SITE, type EmailContent, type EmailOptions } from "./layout";

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}

const render = (subject: string, content: EmailContent, options?: EmailOptions): RenderedEmail => ({
  subject,
  html: renderEmail(content, options),
  text: renderText(content),
});

/* Sent once, when someone joins the waitlist for the first time */
export function waitlistWelcome(productUrl: string, options?: EmailOptions): RenderedEmail {
  const site = productUrl.trim().slice(0, 300);
  return render(
    "You're on the CiteMerit waitlist",
    {
      preheader: "Thanks for joining. We'll email you when early access opens.",
      heading: "You're on the list.",
      paragraphs: [
        "Thanks for joining the CiteMerit waitlist. We're building a simple way for founders to see who ChatGPT, Gemini and Perplexity recommend instead of them, which pages those answers cite, and what to fix each week.",
        ...(site ? [`We noted your site: ${site}. We'll use it to set up your workspace when your invite is ready.`] : []),
        "There's nothing you need to do now. We'll email you when early access opens.",
      ],
      button: { label: "See what we're building", href: SITE },
      note: "If you didn't sign up, you can ignore this email. We won't send anything else unless you join.",
    },
    options
  );
}

/* The sign-in email. Used as the Supabase "Magic Link" template, so the link is a Go template
   placeholder by default. */
export function signInLink(
  href = "{{ .RedirectTo }}&token_hash={{ .TokenHash }}&type=email",
  options?: EmailOptions
): RenderedEmail {
  return render(
    "Your CiteMerit sign-in link",
    {
      preheader: "Use this link to sign in. It works once and expires soon.",
      heading: "Sign in to CiteMerit",
      paragraphs: ["Click the button to sign in. The link works once and expires in an hour."],
      button: { label: "Sign in to CiteMerit", href },
      note: "If you didn't ask to sign in, you can ignore this email. Nobody can get in without this link.",
    },
    options
  );
}
