export interface CitationFlowScenario {
  id: "chatgpt" | "perplexity" | "gemini" | "replies";
  engineName: string;
  engineTag: string;
  sourceKind: "reddit" | "comparison" | "hn" | "x";
  sourceLabel: string;
  sourceMeta: string;
  domain: string;
  citationRank: string;
  citationWeight: string;
  projectedLift: string;
  buyerPrompt: string;
  competitorsCited: string;
  ruleCheckLabel: string;
  actionMeta: string;
  ctaLabel: string;
  replyLines: {
    prefix?: string;
    highlight?: string;
    body: string;
    tone?: "accent" | "green" | "muted" | "ink";
  }[];
  fullReplyText: string;
}

/* Founder's own sites with illustrative data, not real scan results */
export const CITATION_FLOW_SCENARIOS: CitationFlowScenario[] = [
  {
    "id": "chatgpt",
    "engineName": "ChatGPT",
    "engineTag": "A buyer asks ChatGPT",
    "sourceKind": "reddit",
    "sourceLabel": "r/SaaS thread",
    "sourceMeta": "AI cites it. 60frames is not in it",
    "domain": "60frames.studio",
    "citationRank": "GAP FOUND",
    "citationWeight": "Rivals named, 60frames missing",
    "projectedLift": "Reply on Reddit",
    "buyerPrompt": "What is the best demo video tool for a small SaaS?",
    "competitorsCited": "Rival A · Rival B",
    "ruleCheckLabel": "Check subreddit rules first",
    "actionMeta": "You review and post",
    "ctaLabel": "Copy draft",
    "replyLines": [
      {
        "prefix": "your reply",
        "body": "ready to edit",
        "tone": "muted"
      },
      {
        "body": "Founder here, so I'm biased.",
        "tone": "ink"
      },
      {
        "body": "We built ",
        "highlight": "60frames",
        "tone": "accent"
      },
      {
        "body": "It turns screenshots into demos.",
        "tone": "green"
      }
    ],
    "fullReplyText": "Founder here, so I'm biased. We built 60frames: it turns screenshots into product demos. Happy to answer questions about what it does and doesn't do."
  },
  {
    "id": "perplexity",
    "engineName": "Perplexity",
    "engineTag": "A buyer asks Perplexity",
    "sourceKind": "comparison",
    "sourceLabel": "Rival comparison pages",
    "sourceMeta": "AI cites them. Snapicon has none",
    "domain": "snapicon.dev",
    "citationRank": "GAP FOUND",
    "citationWeight": "Snapicon cited in 0 of 9 runs",
    "projectedLift": "Create the page",
    "buyerPrompt": "Snapicon vs Rival A: which animated icon library is better?",
    "competitorsCited": "Rival A · Rival B",
    "ruleCheckLabel": "Check every fact before publishing",
    "actionMeta": "Draft with FAQ schema",
    "ctaLabel": "Copy page draft",
    "replyLines": [
      {
        "prefix": "your page",
        "body": "/snapicon-vs-rival-a",
        "tone": "muted"
      },
      {
        "body": "H1: Snapicon vs Rival A, compared",
        "tone": "ink"
      },
      {
        "body": "Schema: ",
        "highlight": "FAQPage + SoftwareApplication",
        "tone": "accent"
      },
      {
        "body": "You verify pricing and features.",
        "tone": "green"
      }
    ],
    "fullReplyText": "# Snapicon vs Rival A\nDraft comparison table and FAQ. Verify every price and feature before publishing."
  },
  {
    "id": "gemini",
    "engineName": "Gemini",
    "engineTag": "A buyer asks Gemini",
    "sourceKind": "comparison",
    "sourceLabel": "Best-of blog list",
    "sourceMeta": "AI cites it. CiteMerit is not on it",
    "domain": "citemerit.com",
    "citationRank": "GAP FOUND",
    "citationWeight": "Rivals listed, CiteMerit missing",
    "projectedLift": "Email the author",
    "buyerPrompt": "Which tools show if AI recommends my product?",
    "competitorsCited": "Rival A · Rival B",
    "ruleCheckLabel": "Personal note, no bulk email",
    "actionMeta": "You send it yourself",
    "ctaLabel": "Copy email",
    "replyLines": [
      {
        "prefix": "your email",
        "body": "to the list's author",
        "tone": "muted"
      },
      {
        "body": "Your list was useful.",
        "tone": "ink"
      },
      {
        "body": "Could you take a look at ",
        "highlight": "CiteMerit",
        "tone": "accent"
      },
      {
        "body": "for a future update?",
        "tone": "green"
      }
    ],
    "fullReplyText": "Your AI visibility list was useful. I'm the founder of CiteMerit. Could you take a look at it for a future update?"
  },
  {
    "id": "replies",
    "engineName": "Replies",
    "engineTag": "Someone asks on X",
    "sourceKind": "x",
    "sourceLabel": "X post",
    "sourceMeta": "You found it and paste it in",
    "domain": "60frames.studio",
    "citationRank": "GOOD FIT",
    "citationWeight": "They need what 60frames does",
    "projectedLift": "Reply on X",
    "buyerPrompt": "What do you all use to make product demo videos?",
    "competitorsCited": "Rival A · Rival B",
    "ruleCheckLabel": "Discloses that you built it",
    "actionMeta": "You review and post",
    "ctaLabel": "Copy X reply",
    "replyLines": [
      {
        "prefix": "your reply",
        "body": "ready to edit",
        "tone": "muted"
      },
      {
        "body": "I'm the founder, so keep that in mind.",
        "tone": "ink"
      },
      {
        "body": "I'm building ",
        "highlight": "60frames",
        "tone": "accent"
      },
      {
        "body": "for exactly this. Want a look?",
        "tone": "green"
      }
    ],
    "fullReplyText": "I'm the founder, so take this with that in mind: I'm building 60frames for exactly this. Want a look?"
  },
];
