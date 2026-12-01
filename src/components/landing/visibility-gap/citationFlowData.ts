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
    "engineTag": "Source gap · Reddit",
    "sourceKind": "reddit",
    "sourceLabel": "r/SaaS",
    "sourceMeta": "Example thread",
    "domain": "60frames.studio",
    "citationRank": "CITED",
    "citationWeight": "Cited in 3 of 9 runs",
    "projectedLift": "Reply draft",
    "buyerPrompt": "What is the best demo video tool for a small SaaS?",
    "competitorsCited": "Rival A · Rival B",
    "ruleCheckLabel": "Check subreddit rules first",
    "actionMeta": "You review and post",
    "ctaLabel": "Copy draft",
    "replyLines": [
      {
        "prefix": "source",
        "body": "r/SaaS · cited by ChatGPT",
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
        "body": "for quick demo videos. Happy to answer questions.",
        "tone": "green"
      }
    ],
    "fullReplyText": "Founder here, so I'm biased. We built 60frames for quick demo videos. Happy to answer questions about what it does and doesn't do."
  },
  {
    "id": "perplexity",
    "engineName": "Perplexity",
    "engineTag": "Comparison page draft · Web",
    "sourceKind": "comparison",
    "sourceLabel": "/vs-rival-a",
    "sourceMeta": "Missing comparison page",
    "domain": "snapicon.dev",
    "citationRank": "GAP FOUND",
    "citationWeight": "Cited in 0 of 9 runs",
    "projectedLift": "Page draft",
    "buyerPrompt": "Snapicon vs Rival A: which animated icon library is better?",
    "competitorsCited": "Rival A · Rival B",
    "ruleCheckLabel": "Check every fact before publishing",
    "actionMeta": "Draft with FAQ schema",
    "ctaLabel": "Copy page draft",
    "replyLines": [
      {
        "prefix": "page",
        "body": "/snapicon-vs-rival-a",
        "tone": "muted"
      },
      {
        "body": "H1: Snapicon vs Rival A, compared",
        "tone": "ink"
      },
      {
        "body": "Schema: ",
        "highlight": "FAQPage + SoftwareApp",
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
    "engineTag": "Source gap · Blog list",
    "sourceKind": "comparison",
    "sourceLabel": "Best-of blog list",
    "sourceMeta": "Rivals listed, you are not",
    "domain": "citemerit.com",
    "citationRank": "OUTREACH",
    "citationWeight": "Cited in 4 of 9 runs",
    "projectedLift": "Email draft",
    "buyerPrompt": "Which tools show if AI recommends my product?",
    "competitorsCited": "Rival A · Rival B",
    "ruleCheckLabel": "Personal note, no bulk email",
    "actionMeta": "You send it yourself",
    "ctaLabel": "Copy email",
    "replyLines": [
      {
        "prefix": "pitch",
        "body": "to the list's author",
        "tone": "muted"
      },
      {
        "body": "Your AI visibility list was useful.",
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
    "engineTag": "Reply Helper · X",
    "sourceKind": "x",
    "sourceLabel": "X post",
    "sourceMeta": "Example post you paste in",
    "domain": "60frames.studio",
    "citationRank": "YOUR PICK",
    "citationWeight": "Matches your product",
    "projectedLift": "Reply draft",
    "buyerPrompt": "What do you all use to make product demo videos?",
    "competitorsCited": "Rival A · Rival B",
    "ruleCheckLabel": "Discloses that you built it",
    "actionMeta": "You review and post",
    "ctaLabel": "Copy X reply",
    "replyLines": [
      {
        "prefix": "post",
        "body": "X · asking for a tool",
        "tone": "muted"
      },
      {
        "body": "I'm the founder, so take this with that in mind.",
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
