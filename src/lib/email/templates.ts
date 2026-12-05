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
      preheader: "Thanks for joining. We'll email you the moment early access opens.",
      heading: "Thanks for joining — you're on the list.",
      paragraphs: [
        "More buyers now ask AI which tool to use instead of searching Google. CiteMerit checks whether ChatGPT, Gemini and Perplexity name your product when they ask, shows you exactly who gets named instead, and gives you a short, concrete to-do list every week to fix it.",
        ...(site ? [`We noted your site: ${site}. We'll use it to set up your workspace the moment your invite is ready.`] : []),
      ],
      imageCaption: { title: "See the loop in action", subtitle: "What happens every week, once you're in:" },
      image: { file: "workflow.png", width: 560, height: 168 },
      cards: [
        { title: "See the sources AI cites", body: "Find the exact pages ChatGPT, Perplexity and Gemini used as their source — and whether they mention you." },
        { title: "3 clear actions every week", body: "Each action explains why it matters, how much effort it takes, and comes with a draft that does most of the work." },
        { title: "Three engines, one view", body: "Compare answers from ChatGPT, Perplexity and Gemini side by side, with sources and scan dates." },
      ],
      button: { label: "See what we're building", href: SITE },
      note: "There's nothing you need to do now — we'll email you the moment early access opens. If you didn't sign up, you can ignore this email.",
      signature: "— Vikas, founder",
    },
    options
  );
}

/* Sent once, right after a workspace's first successful payment (Starter or Pro) */
export function firstPurchaseWelcome(planName: string, options?: EmailOptions): RenderedEmail {
  return render(
    `Welcome to CiteMerit ${planName}`,
    {
      preheader: "Your plan is active. Here's what happens next.",
      heading: `You're on ${planName} — welcome aboard.`,
      paragraphs: [
        "Thanks for trusting CiteMerit with this. Your plan is active, and your first scan will use it right away: asking ChatGPT and Gemini your buyer questions, and checking every page they cite.",
        "Here's what you get every week from here on:",
      ],
      imageCaption: { title: "See the loop in action", subtitle: "What happens every week, from here on:" },
      image: { file: "workflow.png", width: 560, height: 168 },
      cards: [
        { title: "A weekly scan, done for you", body: "Every Monday, a fresh scan runs automatically and a summary lands in your inbox — no need to remember to check." },
        { title: "3 clear actions every week", body: "Each one explains why it matters, how much effort it takes, and comes with a draft ready to review." },
        { title: "Full control, always", body: "Nothing is ever posted or sent on your behalf. You review every draft before it goes anywhere." },
      ],
      button: { label: "Open your dashboard", href: `${SITE}/dashboard` },
      note: "Questions about your plan or billing? Just reply to this email.",
      signature: "— Vikas, founder",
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
