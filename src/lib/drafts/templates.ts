/*
 * Draft templates that work without any AI key. They never invent facts: anything the founder
 * must supply or check is marked with [square brackets]. Every draft is for the founder to edit
 * and send or publish themselves; nothing here sends or publishes.
 */

export type DraftKind = "comparison_page" | "outreach_email" | "reply";

export interface BrandFacts {
  name: string;
  domain: string;
  summary: string;
  category: string;
  audience: string;
}

export interface Draft {
  kind: DraftKind;
  title: string;
  body: string;
  /* Things to check before sending or publishing */
  checklist: string[];
}

const or = (value: string, fallback: string) => (value.trim() ? value.trim() : fallback);

export function outreachEmail(brand: BrandFacts, page: { url: string; host: string; title: string | null; rivalsListed: string[] }): Draft {
  const pageName = or(page.title ?? "", `your list on ${page.host}`);
  const rivals = page.rivalsListed.slice(0, 3);
  return {
    kind: "outreach_email",
    title: `Email to ${page.host}`,
    body: [
      `Subject: A tool for your "${pageName}" list`,
      "",
      "Hi [name],",
      "",
      `I read ${pageName} (${page.url}). ${rivals.length ? `It was useful to see ${rivals.join(", ")} side by side.` : "It was a useful overview."}`,
      "",
      `I'm the founder of ${brand.name} (https://${brand.domain}), so I'm biased. ${or(brand.summary, `It is a ${or(brand.category, "[category]")} for ${or(brand.audience, "[who it is for]")}.`)}`,
      "",
      `One thing that sets it apart: [one specific, checkable fact, e.g. a feature, a free tier or a price].`,
      "",
      `If it fits, would you consider it next time you update the list? Happy to answer questions or set up access.`,
      "",
      "Thanks,",
      "[your name]",
    ].join("\n"),
    checklist: [
      "Find the author's real name and the right contact (contact page, author profile).",
      "Replace every [bracket] with a true, specific fact.",
      "Send it yourself, one person at a time. Do not send in bulk or follow up more than once.",
    ],
  };
}

export function comparisonPage(brand: BrandFacts, rival: { name: string; domain: string }): Draft {
  const vs = `${brand.name} vs ${rival.name}`;
  return {
    kind: "comparison_page",
    title: `${vs}: which ${or(brand.category, "tool")} should you choose?`,
    body: [
      `# ${vs}: which ${or(brand.category, "tool")} should you choose?`,
      "",
      `*Written by the team behind ${brand.name}. Facts about ${rival.name} come from ${rival.domain ? `https://${rival.domain}` : "its website"}, checked on [date].*`,
      "",
      "## Short answer",
      "",
      `- **Choose ${rival.name}** if [where ${rival.name} is genuinely the better choice].`,
      `- **Choose ${brand.name}** if [where ${brand.name} is the better choice].`,
      "",
      "## At a glance",
      "",
      `| | ${brand.name} | ${rival.name} |`,
      "|---|---|---|",
      "| Price | [your price] | [their price, from their pricing page] |",
      "| Free plan | [yes/no and limits] | [yes/no and limits] |",
      "| Best for | [audience] | [audience] |",
      "| Key feature | [feature] | [feature] |",
      "",
      `## Where ${rival.name} is the better choice`,
      "",
      "- [Be honest. Pages that admit a rival's strengths are trusted more by readers and by AI answers.]",
      "",
      `## Where ${brand.name} is the better choice`,
      "",
      `- ${or(brand.summary, "[what your product does best]")}`,
      "- [A specific, checkable difference.]",
      "",
      "## FAQ",
      "",
      `### Is ${rival.name} free?`,
      "[Answer from their pricing page.]",
      "",
      `### Can I switch from ${rival.name} to ${brand.name}?`,
      "[How, and what moves over.]",
      "",
      `*Last checked: [date]. Found something out of date? [contact email]*`,
    ].join("\n"),
    checklist: [
      `Check every ${rival.name} fact and price on their own site on the day you publish.`,
      "Replace every [bracket]; remove any claim you cannot back up.",
      "Say plainly that the page is written by your team.",
      "Publish it on your site, link it from pricing or features, and add it to your sitemap.",
    ],
  };
}

export function reply(brand: BrandFacts, thread: { url: string; title: string | null }): Draft {
  return {
    kind: "reply",
    title: `Reply on ${or(thread.title ?? "", thread.url)}`,
    body: [
      `[Answer the question first, in a sentence or two, without mentioning ${brand.name}.]`,
      "",
      `Disclosure: I'm the founder of ${brand.name}, so I'm biased. ${or(brand.summary, `It is a ${or(brand.category, "[category]")}.`)} It might fit if [the person's specific need].`,
      "",
      "[If another tool fits them better, say so.]",
    ].join("\n"),
    checklist: [
      "Read the community's rules on self-promotion first.",
      "Keep the founder disclosure. Never post from another account or ask anyone to upvote.",
      "Post it yourself, only where it genuinely answers the question.",
    ],
  };
}
