import { cleanFirstName, renderEmail, renderText, SITE, type EmailContent, type EmailOptions } from "./layout";

export interface RenderedEmail {
  subject: string;
  html: string;
  text: string;
}

export interface PersonalizedEmailOptions extends EmailOptions {
  /* Optional recipient name for personal greetings, e.g. "Vikash" */
  name?: string;
}

const render = (subject: string, content: EmailContent, options?: EmailOptions): RenderedEmail => ({
  subject,
  html: renderEmail(content, options),
  text: renderText(content),
});

const FLOW_DIAGRAM = {
  file: "flow-diagram.png",
  width: 520,
  height: 641,
  alt: "CiteMerit flow: ChatGPT buyer prompt to cited Reddit source gap and review-ready reply draft",
};

const FEATURE_ENGINES = {
  file: "feature-engines.png",
  width: 464,
  height: 265,
  alt: "ChatGPT, Perplexity, Gemini, and Reddit sources tracked in one view",
};

const FEATURE_ACTIONS = {
  file: "feature-actions.png",
  width: 464,
  height: 240,
  alt: "Weekly plan with top 3 actions ready and founder progress status",
};

const FEATURE_UPDATES = {
  file: "feature-updates.png",
  width: 464,
  height: 262,
  alt: "Weekly email digest enabled with Slack and Telegram updates coming soon",
};

/* Sent once, when someone joins the waitlist for the first time */
export function waitlistWelcome(productUrl: string, options?: PersonalizedEmailOptions): RenderedEmail {
  const site = productUrl.trim().slice(0, 300);
  const person = cleanFirstName(options?.name);
  const subject = person ? `Thank you, ${person} — you're on the CiteMerit waitlist` : "You're on the CiteMerit waitlist";
  const heading = person ? `Thank you, ${person} — you're on the list.` : "Thank you — you're on the list.";

  return render(
    subject,
    {
      preheader: person
        ? `Thank you for joining, ${person}. We'll email you the moment early access opens.`
        : "Thanks for joining. We'll email you the moment early access opens.",
      heading,
      paragraphs: [
        "More buyers now ask ChatGPT, Perplexity, and Gemini which tool to pick instead of digging through ten search links. CiteMerit shows who AI recommends instead of you, points to the exact sources those answers cite, and hands you a focused fix list every week.",
        ...(site
          ? [`We noted your site (${site}) and will pre-configure your workspace the moment your invite opens.`]
          : []),
      ],
      ...(site
        ? {
            metaPill: {
              dotColor: "#10b981",
              label: "Site queued",
              value: site,
              rightText: "Early access",
            },
          }
        : {}),
      imageCaption: {
        title: "Track AI answers, find source gaps, fix them",
        subtitle: "Here's the exact loop CiteMerit runs for your product once you're in:",
      },
      image: FLOW_DIAGRAM,
      featureCards: [
        {
          image: FEATURE_ENGINES,
          title: "Three engines, one view",
          body: "Compare how ChatGPT, Perplexity, and Gemini answer your buyer questions side by side — with cited sources and scan dates. Claude is coming soon.",
        },
        {
          image: FEATURE_ACTIONS,
          title: "3 clear actions every week",
          body: "Each fix explains why it matters, how much effort it takes, and comes with a review-ready draft so you stay in control.",
        },
      ],
      button: { label: "See what we're building", href: SITE },
      note: "There's nothing you need to do right now — we'll email you as soon as early access opens. If you didn't join, you can safely ignore this email.",
      founderSignoff: { lead: "Talk soon," },
    },
    options
  );
}

/* Sent once, right after a workspace's first successful payment (Starter or Pro) */
export function firstPurchaseWelcome(planName: string, options?: PersonalizedEmailOptions): RenderedEmail {
  const person = cleanFirstName(options?.name);
  const subject = person ? `Thank you, ${person} — CiteMerit ${planName} is live` : `Welcome to CiteMerit ${planName}`;
  const heading = person ? `Thank you, ${person} — ${planName} is active.` : `Thank you — ${planName} is active.`;

  return render(
    subject,
    {
      preheader: person
        ? `Thank you for upgrading, ${person}. Your ${planName} workspace and weekly scans are active.`
        : `Your ${planName} plan is active. Here's what happens next.`,
      heading,
      paragraphs: [
        `Thank you for trusting CiteMerit with your AI visibility. Your ${planName} plan is unlocked and ready right now — your scans track buyer questions across ChatGPT, Perplexity, and Gemini, dissect every cited page, and turn gaps into weekly fixes.`,
      ],
      metaPill: {
        dotColor: "#10b981",
        label: `${planName} plan`,
        value: "Weekly scans on",
        rightText: "Active",
      },
      button: { label: "Open your dashboard", href: `${SITE}/dashboard` },
      buttonPlacement: "top",
      imageCaption: {
        title: "Your weekly visibility loop is live",
        subtitle: "From buyer question to cited source gap and review-ready draft — prepared automatically:",
      },
      image: FLOW_DIAGRAM,
      featureCards: [
        {
          image: FEATURE_UPDATES,
          title: "Updates without the dashboard",
          body: "Your Monday email brief is turned on — top 3 actions and what changed, straight in your inbox. Slack and Telegram updates are coming soon.",
        },
        {
          image: FEATURE_ACTIONS,
          title: "3 clear actions every week",
          body: "Prioritized by real impact and effort, with ready-to-edit drafts. Nothing is ever posted or sent without your approval.",
        },
        {
          image: FEATURE_ENGINES,
          title: "Three engines, one view",
          body: "Monitor ChatGPT, Perplexity, and Gemini together with every cited thread, list, and comparison page. Claude support is up next.",
        },
      ],
      note: "Questions about your plan, billing, or first scan? Just reply directly to this email — I read every one.",
      founderSignoff: { lead: "Thanks again for backing us," },
    },
    options
  );
}

/* The signup / sign-in email. Used as the Supabase "Magic Link" template, so the link is a Go
   template placeholder by default. */
export function signInLink(
  href = "{{ .RedirectTo }}&token_hash={{ .TokenHash }}&type=email",
  options?: PersonalizedEmailOptions
): RenderedEmail {
  const person = cleanFirstName(options?.name);
  const subject = person ? `Welcome to CiteMerit, ${person} — your sign-in link` : "Welcome to CiteMerit — your sign-in link";
  const heading = person ? `Welcome to CiteMerit, ${person}.` : "Welcome to CiteMerit.";

  return render(
    subject,
    {
      preheader: person
        ? `Welcome, ${person}. Use this one-time link to open your CiteMerit workspace.`
        : "Use this one-time link to open your CiteMerit workspace.",
      heading,
      paragraphs: [
        person
          ? `Glad to have you here, ${person}. Use the button below to jump straight into your workspace and run your AI visibility check.`
          : "Glad to have you here. Use the button below to jump straight into your workspace and run your AI visibility check.",
      ],
      button: { label: "Sign in to CiteMerit", href },
      buttonHint: "One-time sign-in link · Expires in 60 minutes",
      buttonPlacement: "top",
      imageCaption: {
        title: "What's waiting inside",
        subtitle: "See where AI recommends rivals instead of you, and get ready-to-edit fixes:",
      },
      image: FLOW_DIAGRAM,
      featureCards: [
        {
          image: FEATURE_ENGINES,
          title: "Three engines, one view",
          body: "Compare answers from ChatGPT, Perplexity, and Gemini in one workspace, complete with cited sources and weekly snapshots.",
        },
      ],
      note: "If you didn't request this link, you can safely ignore this email — nobody can access your workspace without it.",
      founderSignoff: { lead: "See you inside," },
    },
    options
  );
}
