/* Shared shapes for the scan engine. Kept free of framework code so scripts and tests can use them. */

export interface Competitor {
  name: string;
  aliases?: string[];
}

export interface ScanConfig {
  brand: string;
  domain: string;
  aliases?: string[];
  competitors?: Competitor[];
  questions: string[];
}

export interface Usage {
  inputTokens: number;
  outputTokens: number;
  searchCalls: number;
}

/* One AI answer to one buyer question. Answers collected by hand use the same shape. */
export interface Answer {
  engine: string;
  question: string;
  answer: string;
  sources?: string[];
  usage?: Usage;
}

export interface SourceCount {
  url: string;
  host: string;
  count: number;
  own: boolean;
}

export interface AnswerRow {
  engine: string;
  question: string;
  named: boolean;
  rivals: string[];
  sourceCount: number;
}

export interface Analysis {
  total: number;
  named: number;
  engines: Record<string, { total: number; named: number }>;
  rivals: [name: string, answers: number][];
  sources: SourceCount[];
  rows: AnswerRow[];
}

/* ---- Live scan engine ---- */

export type EngineId = "openai" | "gemini" | "perplexity";

export interface CitedSource {
  url: string;
  title?: string;
}

/* What one engine returned for one question */
export interface EngineAnswer {
  engine: EngineId;
  model: string;
  answer: string;
  sources: CitedSource[];
  usage: Usage;
}

export interface AskOptions {
  key: string;
  model: string;
  send?: typeof fetch;
  signal?: AbortSignal;
}
