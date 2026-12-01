export type AiEngineId = "chatgpt" | "perplexity" | "claude" | "gemini" | "grok";

export type SourceChannelId = "x" | "producthunt" | "reddit" | "hn";

export type ReplyToneId = "no-link" | "founder" | "direct";

export interface EngineAuditMetric {
  id: AiEngineId;
  name: string;
  score: number;
  mentions: number;
  totalQueries: number;
  topCompetitor: string;
  avgRank: string;
}

export interface CompetitorSov {
  name: string;
  domain: string;
  shareOfVoice: number;
  avgRank: string;
  citedSources: number;
  isTarget?: boolean;
}

export interface PromptCitationRef {
  channel: SourceChannelId;
  handle: string;
  title: string;
  isOpen: boolean;
}

export interface BuyerPromptAudit {
  id: string;
  query: string;
  intentTag: string;
  mentionedEngines: AiEngineId[];
  topWinner: string;
  answers: {
    chatgpt: string;
    perplexity: string;
  };
  citations: PromptCitationRef[];
}

export interface CitedSourceOpportunity {
  id: string;
  channel: SourceChannelId;
  handle: string;
  meta: string;
  title: string;
  snippet: string;
  citedBy: AiEngineId[];
  intentScore: number;
  estimatedLift: string;
  locked: boolean;
  replies: Record<ReplyToneId, string>;
}

export interface GeoGapSummary {
  recommendedSlug: string;
  targetCompetitor: string;
  missingChecks: {
    label: string;
    detail: string;
    present: boolean;
  }[];
}

export interface AuditReport {
  domain: string;
  brandName: string;
  category: string;
  scannedAtLabel: string;
  visibilityScore: number;
  grade: "Critical" | "Low" | "Growing";
  mentionedPrompts: number;
  totalPrompts: number;
  missedMonthlyBuyers: number;
  totalCitedSourcesFound: number;
  engines: EngineAuditMetric[];
  competitors: CompetitorSov[];
  prompts: BuyerPromptAudit[];
  citedSources: CitedSourceOpportunity[];
  geoGap: GeoGapSummary;
}
