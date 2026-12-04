import type { EngineConfig } from "./engines";
import { findMentions, sourceHost, type Mention, type NamedThing } from "./mentions";
import { ProviderError } from "./providers/http";
import type { EngineAnswer, EngineId } from "./types";

/*
 * Scan runner. A scan becomes one task per (prompt, engine, run). Workers claim a few tasks,
 * ask the engines, and store every answer with who it named and which pages it cited.
 * All storage goes through ScanRepo, so this file has no database code and is fully testable.
 */

export interface BrandSetup {
  workspaceId: string;
  brand: { id: string; name: string; domain: string; aliases: string[] };
  prompts: { id: string; text: string }[];
  competitors: NamedThing[];
}

export interface ScanTask {
  id: string;
  workspaceId: string;
  scanId: string;
  promptId: string | null;
  promptText: string;
  engine: EngineId;
  runIndex: number;
  attempts: number;
}

export interface StoredResult {
  answer: EngineAnswer;
  mentions: Mention[];
  sources: { url: string; host: string; title?: string; position: number }[];
  cachedFrom?: string;
}

export interface ScanRepo {
  getBrandSetup(brandId: string): Promise<BrandSetup | null>;
  getScanSetup(scanId: string): Promise<BrandSetup | null>;
  /* Answers paid for since the date, plus tasks still waiting, for the monthly limit */
  countUsage(workspaceId: string, since: Date): Promise<number>;
  createScan(
    scan: { workspaceId: string; brandId: string; trigger: ScanTrigger; engines: EngineId[]; runsPerPrompt: number },
    tasks: { promptId: string; promptText: string; engine: EngineId; runIndex: number }[]
  ): Promise<string>;
  claimTasks(limit: number): Promise<ScanTask[]>;
  findRecentAnswer(task: ScanTask, since: Date): Promise<{ answerId: string; result: EngineAnswer } | null>;
  saveResult(task: ScanTask, result: StoredResult): Promise<void>;
  failTask(task: ScanTask, error: string, retry: boolean): Promise<void>;
  /* Marks scans finished when none of their tasks are open; returns how many tasks are still queued overall */
  finishScans(scanIds: string[]): Promise<number>;
}

export type ScanTrigger = "manual" | "onboarding" | "scheduled";

export const SCAN_LIMITS = {
  maxAnswersPerScan: 120,
  maxAttempts: 3,
  callTimeoutMs: 40_000,
  cacheHours: 24,
};

export class ScanError extends Error {
  constructor(
    message: string,
    readonly code: "no_brand" | "no_prompts" | "no_engines" | "too_big" | "over_limit"
  ) {
    super(message);
    this.name = "ScanError";
  }
}

export function monthStart(now = new Date()): Date {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
}

export async function startScan(
  repo: ScanRepo,
  input: { brandId: string; trigger: ScanTrigger; runsPerPrompt?: number },
  engines: EngineConfig[],
  { monthlyLimit, now = new Date() }: { monthlyLimit: number; now?: Date }
): Promise<{ scanId: string; tasks: number }> {
  const setup = await repo.getBrandSetup(input.brandId);
  if (!setup) throw new ScanError("Brand not found.", "no_brand");
  if (setup.prompts.length === 0) throw new ScanError("Add at least one buyer question first.", "no_prompts");
  if (engines.length === 0) throw new ScanError("No AI engine is set up yet.", "no_engines");

  const runs = Math.min(Math.max(input.runsPerPrompt ?? 3, 1), 10);
  const tasks = setup.prompts.flatMap((prompt) =>
    engines.flatMap((engine) =>
      Array.from({ length: runs }, (_, i) => ({ promptId: prompt.id, promptText: prompt.text, engine: engine.id, runIndex: i + 1 }))
    )
  );
  if (tasks.length > SCAN_LIMITS.maxAnswersPerScan) {
    throw new ScanError(`This scan would need ${tasks.length} answers; the most per scan is ${SCAN_LIMITS.maxAnswersPerScan}.`, "too_big");
  }
  const used = await repo.countUsage(setup.workspaceId, monthStart(now));
  if (used + tasks.length > monthlyLimit) {
    throw new ScanError(`Monthly limit reached: ${used} of ${monthlyLimit} answers used, this scan needs ${tasks.length}.`, "over_limit");
  }

  const scanId = await repo.createScan(
    { workspaceId: setup.workspaceId, brandId: setup.brand.id, trigger: input.trigger, engines: engines.map((e) => e.id), runsPerPrompt: runs },
    tasks
  );
  return { scanId, tasks: tasks.length };
}

export function buildResult(answer: EngineAnswer, setup: BrandSetup): StoredResult {
  return {
    answer,
    mentions: findMentions(answer.answer, setup.brand, setup.competitors),
    sources: answer.sources.map((s, i) => ({ url: s.url, title: s.title, host: sourceHost(s.url, s.title), position: i + 1 })),
  };
}

export async function runTask(
  repo: ScanRepo,
  task: ScanTask,
  engines: EngineConfig[],
  { now = new Date(), setupCache = new Map<string, BrandSetup | null>() } = {}
): Promise<"done" | "cached" | "retry" | "failed"> {
  const fail = async (message: string, retryable: boolean) => {
    const retry = retryable && task.attempts < SCAN_LIMITS.maxAttempts;
    await repo.failTask(task, message.slice(0, 500), retry);
    return retry ? ("retry" as const) : ("failed" as const);
  };

  if (!setupCache.has(task.scanId)) setupCache.set(task.scanId, await repo.getScanSetup(task.scanId));
  const setup = setupCache.get(task.scanId);
  if (!setup) return fail("The scan or its brand no longer exists.", false);

  const since = new Date(now.getTime() - SCAN_LIMITS.cacheHours * 3_600_000);
  const recent = await repo.findRecentAnswer(task, since);
  if (recent) {
    await repo.saveResult(task, { ...buildResult(recent.result, setup), cachedFrom: recent.answerId });
    return "cached";
  }

  const engine = engines.find((e) => e.id === task.engine);
  if (!engine) return fail(`The ${task.engine} engine is not set up.`, false);

  try {
    const answer = await engine.ask(task.promptText, {
      key: engine.key,
      model: engine.model,
      signal: AbortSignal.timeout(SCAN_LIMITS.callTimeoutMs),
    });
    if (!answer.answer) return fail(`${engine.label} returned an empty answer.`, true);
    await repo.saveResult(task, buildResult(answer, setup));
    return "done";
  } catch (error) {
    const retryable = error instanceof ProviderError ? error.retryable : true;
    return fail(error instanceof Error ? error.message : String(error), retryable);
  }
}

/* One worker pass: claim and run small batches until the time budget is used up. */
export async function processQueue(
  repo: ScanRepo,
  engines: EngineConfig[],
  { budgetMs = 20_000, batchSize = 4, clock = () => Date.now() } = {}
): Promise<{ processed: number; queued: number; outcomes: Record<string, number> }> {
  const started = clock();
  const outcomes: Record<string, number> = {};
  const scanIds = new Set<string>();
  const setupCache = new Map<string, BrandSetup | null>();
  let processed = 0;

  while (clock() - started < budgetMs) {
    const tasks = await repo.claimTasks(batchSize);
    if (tasks.length === 0) break;
    const results = await Promise.all(tasks.map((task) => runTask(repo, task, engines, { setupCache })));
    tasks.forEach((task, i) => {
      scanIds.add(task.scanId);
      outcomes[results[i]] = (outcomes[results[i]] ?? 0) + 1;
    });
    processed += tasks.length;
  }

  const queued = await repo.finishScans([...scanIds]);
  return { processed, queued, outcomes };
}
