import { SITE } from "@/lib/email/layout";
import { renderEmail, renderText } from "@/lib/email/layout";
import type { RenderedEmail } from "@/lib/email/templates";
import { describeChange, type WeekComparison } from "./compare";

/* The Monday email: what changed, and this week's 3 actions. Plain facts, no promises. */

export interface DigestInput {
  brandName: string;
  answers: number;
  named: number;
  comparison: WeekComparison;
  actions: { title: string; why: string }[];
  unsubscribeUrl: string;
}

export function weeklyDigest(input: DigestInput): RenderedEmail {
  const c = input.comparison;
  const changes = [
    describeChange("Named in AI answers", c.namedRate, "%"),
    describeChange("Cited pages that list you", c.listsYou),
    describeChange("Source gaps", c.gaps),
    ...(c.readiness ? [describeChange("AI-readiness score", c.readiness)] : []),
    ...c.questionsWon.map((q) => `Now named for: "${q}"`),
    ...c.questionsLost.map((q) => `No longer named for: "${q}"`),
    ...c.closedGaps.map((host) => `${host} no longer leaves you out`),
    ...c.newGaps.map((host) => `New gap: ${host} is cited and leaves you out`),
  ];

  const content = {
    preheader: `${input.brandName} was named in ${input.named} of ${input.answers} AI answers this week.`,
    heading: `Your week in AI answers`,
    paragraphs: [
      `This week's scan asked AI engines your buyer questions. ${input.brandName} was named in ${input.named} of ${input.answers} answers.`,
      "Answers change from run to run, so look at the trend over a few weeks rather than one number.",
    ],
    sections: [
      { heading: "What changed", items: changes },
      { heading: "This week's actions", items: input.actions.slice(0, 3).map((a) => `${a.title}. ${a.why}`) },
    ],
    button: { label: "Open your dashboard", href: `${SITE}/dashboard` },
    footerLink: { label: "Stop the weekly email", href: input.unsubscribeUrl },
  };

  return {
    subject: `${input.brandName}: named in ${input.named} of ${input.answers} AI answers this week`,
    html: renderEmail(content),
    text: renderText(content),
  };
}

export function waitlistAlert(signup: { email: string; productUrl: string; problem: string; total: number | null }): RenderedEmail {
  const content = {
    preheader: `${signup.email} joined the waitlist.`,
    heading: "New waitlist signup",
    paragraphs: [`${signup.email} joined the CiteMerit waitlist${signup.total !== null ? `. ${signup.total} people are waiting now.` : "."}`],
    sections: [{ heading: "Details", items: [`Website: ${signup.productUrl}`, `Problem: ${signup.problem || "(not given)"}`] }],
  };
  return { subject: `Waitlist: ${signup.email}`, html: renderEmail(content), text: renderText(content) };
}
