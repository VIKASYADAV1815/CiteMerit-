import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { BrandSetup, ScanRepo, ScanTask } from "./runner";
import type { EngineAnswer, EngineId } from "./types";

/* The scan runner's storage, on Supabase with the server (secret) key. */

function check<T>(label: string, result: { data: T; error: { message: string } | null }): T {
  if (result.error) throw new Error(`${label}: ${result.error.message}`);
  return result.data;
}

/* For .single(): a missing row is an error too */
function one<T>(label: string, result: { data: T | null; error: { message: string } | null }): T {
  const data = check(label, result);
  if (data === null) throw new Error(`${label}: no row returned`);
  return data;
}

interface TaskRow {
  id: string;
  workspace_id: string;
  scan_id: string;
  prompt_id: string | null;
  prompt_text: string;
  engine: EngineId;
  run_index: number;
  attempts: number;
}

const toTask = (row: TaskRow): ScanTask => ({
  id: row.id,
  workspaceId: row.workspace_id,
  scanId: row.scan_id,
  promptId: row.prompt_id,
  promptText: row.prompt_text,
  engine: row.engine,
  runIndex: row.run_index,
  attempts: row.attempts,
});

export function supabaseScanRepo(db: SupabaseClient): ScanRepo {
  async function getBrandSetup(brandId: string): Promise<BrandSetup | null> {
    const brand = check(
      "brand",
      await db.from("brands").select("id, workspace_id, name, domain, aliases").eq("id", brandId).maybeSingle()
    );
    if (!brand) return null;
    const prompts = check(
      "prompts",
      await db.from("prompts").select("id, text").eq("brand_id", brandId).eq("active", true).order("created_at")
    );
    const competitors = check(
      "competitors",
      await db.from("competitors").select("id, name, aliases").eq("brand_id", brandId).order("created_at")
    );
    return {
      workspaceId: brand.workspace_id,
      brand: { id: brand.id, name: brand.name, domain: brand.domain, aliases: brand.aliases ?? [] },
      prompts: prompts ?? [],
      competitors: (competitors ?? []).map((c) => ({ name: c.name, aliases: c.aliases ?? [], competitorId: c.id })),
    };
  }

  return {
    getBrandSetup,

    async getScanSetup(scanId) {
      const scan = check("scan", await db.from("scans").select("brand_id").eq("id", scanId).maybeSingle());
      return scan ? getBrandSetup(scan.brand_id) : null;
    },

    async countUsage(workspaceId, since) {
      const paid = await db
        .from("usage_events")
        .select("id", { count: "exact", head: true })
        .eq("workspace_id", workspaceId)
        .eq("kind", "ai_answer")
        .gte("created_at", since.toISOString());
      const open = await db
        .from("scan_tasks")
        .select("id", { count: "exact", head: true })
        .eq("workspace_id", workspaceId)
        .in("status", ["queued", "running"]);
      if (paid.error || open.error) throw new Error(`usage: ${(paid.error ?? open.error)?.message}`);
      return (paid.count ?? 0) + (open.count ?? 0);
    },

    async createScan(scan, tasks) {
      const created = one(
        "create scan",
        await db
          .from("scans")
          .insert({
            workspace_id: scan.workspaceId,
            brand_id: scan.brandId,
            trigger: scan.trigger,
            engines: scan.engines,
            runs_per_prompt: scan.runsPerPrompt,
          })
          .select("id")
          .single()
      ) as { id: string };
      const { error } = await db.from("scan_tasks").insert(
        tasks.map((t) => ({
          workspace_id: scan.workspaceId,
          scan_id: created.id,
          prompt_id: t.promptId,
          prompt_text: t.promptText,
          engine: t.engine,
          run_index: t.runIndex,
        }))
      );
      if (error) {
        await db.from("scans").delete().eq("id", created.id);
        throw new Error(`create tasks: ${error.message}`);
      }
      return created.id as string;
    },

    async claimTasks(limit) {
      const rows = check("claim tasks", await db.rpc("claim_scan_tasks", { max_tasks: limit }));
      return ((rows ?? []) as TaskRow[]).map(toTask);
    },

    async findRecentAnswer(task, since) {
      const answer = check(
        "recent answer",
        await db
          .from("answers")
          .select("id, engine, model, answer_text")
          .eq("workspace_id", task.workspaceId)
          .eq("prompt_text", task.promptText)
          .eq("engine", task.engine)
          .eq("run_index", task.runIndex)
          .neq("scan_id", task.scanId)
          .gte("created_at", since.toISOString())
          .order("created_at", { ascending: false })
          .limit(1)
          .maybeSingle()
      );
      if (!answer) return null;
      const cited = check(
        "recent sources",
        await db.from("citations").select("position, sources(url, title)").eq("answer_id", answer.id).order("position")
      ) as unknown as { position: number; sources: { url: string; title: string | null } | null }[];
      const result: EngineAnswer = {
        engine: answer.engine,
        model: answer.model ?? "",
        answer: answer.answer_text,
        sources: (cited ?? []).flatMap((c) => (c.sources ? [{ url: c.sources.url, title: c.sources.title ?? undefined }] : [])),
        usage: { inputTokens: 0, outputTokens: 0, searchCalls: 0 },
      };
      return { answerId: answer.id, result };
    },

    async saveResult(task, { answer, mentions, sources, cachedFrom }) {
      const brand = mentions.find((m) => m.isBrand);
      const saved = one(
        "save answer",
        await db
          .from("answers")
          .upsert(
            {
              workspace_id: task.workspaceId,
              scan_id: task.scanId,
              prompt_id: task.promptId,
              prompt_text: task.promptText,
              engine: task.engine,
              model: answer.model,
              run_index: task.runIndex,
              answer_text: answer.answer,
              brand_named: Boolean(brand),
              brand_position: brand?.position ?? null,
              input_tokens: cachedFrom ? 0 : answer.usage.inputTokens,
              output_tokens: cachedFrom ? 0 : answer.usage.outputTokens,
              search_calls: cachedFrom ? 0 : answer.usage.searchCalls,
            },
            { onConflict: "scan_id,prompt_text,engine,run_index" }
          )
          .select("id")
          .single()
      ) as { id: string };

      check("clear mentions", await db.from("mentions").delete().eq("answer_id", saved.id));
      if (mentions.length) {
        check(
          "save mentions",
          await db.from("mentions").insert(
            mentions.map((m) => ({
              workspace_id: task.workspaceId,
              answer_id: saved.id,
              competitor_id: m.competitorId ?? null,
              name: m.name,
              is_brand: m.isBrand,
              position: m.position,
            }))
          )
        );
      }

      if (sources.length) {
        const rows = check(
          "save sources",
          await db
            .from("sources")
            .upsert(
              sources.map((s) => ({ workspace_id: task.workspaceId, url: s.url, host: s.host, title: s.title ?? null })),
              { onConflict: "workspace_id,url" }
            )
            .select("id, url")
        ) as { id: string; url: string }[];
        const idByUrl = new Map(rows.map((r) => [r.url, r.id]));
        check(
          "save citations",
          await db.from("citations").upsert(
            sources.flatMap((s) =>
              idByUrl.has(s.url)
                ? [{ workspace_id: task.workspaceId, answer_id: saved.id, source_id: idByUrl.get(s.url), position: s.position }]
                : []
            ),
            { onConflict: "answer_id,source_id" }
          )
        );
      }

      if (!cachedFrom) {
        check(
          "save usage",
          await db.from("usage_events").insert({
            workspace_id: task.workspaceId,
            scan_id: task.scanId,
            kind: "ai_answer",
            provider: task.engine,
            model: answer.model,
            input_tokens: answer.usage.inputTokens,
            output_tokens: answer.usage.outputTokens,
            search_calls: answer.usage.searchCalls,
          })
        );
      }

      check(
        "finish task",
        await db
          .from("scan_tasks")
          .update({ status: "done", finished_at: new Date().toISOString(), locked_at: null, last_error: null })
          .eq("id", task.id)
      );
      await db
        .from("scans")
        .update({ status: "running", started_at: new Date().toISOString() })
        .eq("id", task.scanId)
        .is("started_at", null);
    },

    async failTask(task, error, retry) {
      check(
        "fail task",
        await db
          .from("scan_tasks")
          .update({
            status: retry ? "queued" : "failed",
            last_error: error,
            locked_at: null,
            finished_at: retry ? null : new Date().toISOString(),
          })
          .eq("id", task.id)
      );
    },

    async finishScans(scanIds) {
      for (const scanId of scanIds) {
        const tasks = check("scan tasks", await db.from("scan_tasks").select("status, last_error").eq("scan_id", scanId)) as {
          status: string;
          last_error: string | null;
        }[];
        if (tasks.some((t) => t.status === "queued" || t.status === "running")) continue;
        const done = tasks.filter((t) => t.status === "done").length;
        const failed = tasks.length - done;
        const firstError = tasks.find((t) => t.last_error)?.last_error;
        check(
          "finish scan",
          await db
            .from("scans")
            .update({
              status: done > 0 ? "done" : "failed",
              error: failed > 0 ? `${failed} of ${tasks.length} answers failed${firstError ? `: ${firstError}` : ""}`.slice(0, 500) : null,
              finished_at: new Date().toISOString(),
            })
            .eq("id", scanId)
            .in("status", ["queued", "running"])
        );
      }
      const queued = await db.from("scan_tasks").select("id", { count: "exact", head: true }).eq("status", "queued");
      if (queued.error) throw new Error(`queued count: ${queued.error.message}`);
      return queued.count ?? 0;
    },
  };
}
