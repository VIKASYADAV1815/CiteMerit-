/*
 * Runs the real migration in an in-memory Postgres (PGlite) with small stand-ins for what
 * Supabase provides (auth.users, auth.uid() and the anon, authenticated and service roles),
 * then checks that one workspace can never see or change another's data.
 */
import fs from "node:fs";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import { beforeAll, describe, expect, it } from "vitest";

const MIGRATIONS = path.join(__dirname, "..", "migrations");

const SUPABASE_STANDINS = `
  create role anon nologin;
  create role authenticated nologin;
  create role service_role nologin bypassrls;
  create schema auth;
  create table auth.users (id uuid primary key, email text);
  create function auth.uid() returns uuid language sql stable as
    $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
  grant usage on schema auth, public to anon, authenticated, service_role;
  grant execute on function auth.uid() to anon, authenticated, service_role;
  alter default privileges in schema public grant all on tables to anon, authenticated, service_role;
`;

const A = "00000000-0000-4000-8000-00000000000a";
const B = "00000000-0000-4000-8000-00000000000b";
const MEMBER = "00000000-0000-4000-8000-0000000000c1";
const WS_A = "10000000-0000-4000-8000-00000000000a";
const WS_B = "10000000-0000-4000-8000-00000000000b";
const BRAND_A = "20000000-0000-4000-8000-00000000000a";
const BRAND_B = "20000000-0000-4000-8000-00000000000b";

let db: PGlite;

/* Runs SQL as a signed-in user (or anon when user is null), then switches back */
async function as<T = Record<string, unknown>>(user: string | null, sql: string, params: unknown[] = []) {
  await db.query("select set_config('request.jwt.claim.sub', $1, false)", [user ?? ""]);
  await db.exec(`set role ${user ? "authenticated" : "anon"}`);
  try {
    return (await db.query<T>(sql, params)).rows;
  } finally {
    await db.exec("reset role");
  }
}

const fails = (user: string | null, sql: string, params: unknown[] = []) =>
  expect(as(user, sql, params)).rejects.toThrow();

beforeAll(async () => {
  db = new PGlite();
  await db.exec(SUPABASE_STANDINS);
  for (const file of fs.readdirSync(MIGRATIONS).filter((f) => f.endsWith(".sql")).sort()) {
    await db.exec(fs.readFileSync(path.join(MIGRATIONS, file), "utf8"));
  }

  /* Seed as the server would: two workspaces, one extra member in A, data in each */
  await db.exec(`
    insert into auth.users values ('${A}', 'a@x.test'), ('${B}', 'b@x.test'), ('${MEMBER}', 'm@x.test');
    insert into public.workspaces (id, name, owner_id) values ('${WS_A}', 'A', '${A}'), ('${WS_B}', 'B', '${B}');
    insert into public.workspace_members values
      ('${WS_A}', '${A}', 'owner'), ('${WS_B}', '${B}', 'owner'), ('${WS_A}', '${MEMBER}', 'member');
    insert into public.brands (id, workspace_id, name, domain) values
      ('${BRAND_A}', '${WS_A}', 'Snapicon', 'snapicon.dev'), ('${BRAND_B}', '${WS_B}', 'Other', 'other.dev');
    insert into public.invites (email) values ('a@x.test');
  `);
  for (const [ws, brand] of [[WS_A, BRAND_A], [WS_B, BRAND_B]]) {
    await db.query(
      `with s as (insert into public.scans (workspace_id, brand_id, status) values ($1, $2, 'done') returning id),
            a as (insert into public.answers (workspace_id, scan_id, prompt_text, engine, answer_text, brand_named)
                  select $1, id, 'best icons?', 'openai', 'Lordicon', false from s returning id),
            src as (insert into public.sources (workspace_id, url, host) values ($1, 'https://list.test/' || $1, 'list.test') returning id)
       insert into public.citations (workspace_id, answer_id, source_id) select $1, a.id, src.id from a, src`,
      [ws, brand]
    );
    await db.query(
      `insert into public.actions (workspace_id, brand_id, week_of, title, why) values ($1, $2, '2026-12-07', 'Email the list author', 'Cited 5 times')`,
      [ws, brand]
    );
    await db.query(
      `insert into public.usage_events (workspace_id, kind, cost_usd) values ($1, 'ai_answer', 0.03)`,
      [ws]
    );
  }
});

describe("workspace isolation", () => {
  const tables = [
    "workspaces", "workspace_members", "brands", "scans", "answers",
    "sources", "citations", "actions", "usage_events",
  ];

  it.each(tables)("user A sees only workspace A in %s", async (table) => {
    const column = table === "workspaces" ? "id" : "workspace_id";
    const rows = await as<{ ws: string }>(A, `select distinct ${column}::text as ws from public.${table}`);
    expect(rows.map((r) => r.ws)).toEqual([WS_A]);
  });

  it("user B sees only workspace B", async () => {
    expect(await as(B, "select name from public.brands")).toEqual([{ name: "Other" }]);
  });

  it("a user outside every workspace sees nothing", async () => {
    const stranger = "00000000-0000-4000-8000-0000000000ff";
    expect(await as(stranger, "select * from public.brands")).toEqual([]);
  });

  it("the public anon key cannot read anything", async () => {
    await fails(null, "select * from public.brands");
    await fails(null, "select * from public.workspaces");
  });

  it("nobody but the server can read the invite list", async () => {
    await fails(A, "select * from public.invites");
  });
});

describe("what users may change", () => {
  it("adds a brand and a competitor in their own workspace", async () => {
    await as(A, `insert into public.brands (workspace_id, name, domain) values ($1, 'Second', 'second.dev')`, [WS_A]);
    await as(A, `insert into public.competitors (workspace_id, brand_id, name) values ($1, $2, 'Lordicon')`, [WS_A, BRAND_A]);
    expect(await as(A, "select name from public.competitors")).toEqual([{ name: "Lordicon" }]);
  });

  it("cannot add a brand to someone else's workspace", async () => {
    await fails(A, `insert into public.brands (workspace_id, name, domain) values ($1, 'Sneaky', 'sneaky.dev')`, [WS_B]);
  });

  it("cannot attach a row in their workspace to another workspace's brand", async () => {
    await fails(A, `insert into public.prompts (workspace_id, brand_id, text) values ($1, $2, 'best icons?')`, [WS_A, BRAND_B]);
  });

  it("cannot move a brand to another workspace", async () => {
    await fails(A, `update public.brands set workspace_id = $1 where id = $2`, [WS_B, BRAND_A]);
  });

  it("cannot touch another workspace's rows", async () => {
    await as(A, `update public.brands set name = 'Hacked' where id = $1`, [BRAND_B]);
    await as(A, `delete from public.brands where id = $1`, [BRAND_B]);
    const rows = await db.query<{ name: string }>("select name from public.brands where id = $1", [BRAND_B]);
    expect(rows.rows).toEqual([{ name: "Other" }]);
  });

  it("cannot write scan results, sources or costs", async () => {
    await fails(A, `insert into public.scans (workspace_id, brand_id) values ($1, $2)`, [WS_A, BRAND_A]);
    await fails(A, `update public.answers set brand_named = true`);
    await fails(A, `insert into public.usage_events (workspace_id, kind) values ($1, 'ai_answer')`, [WS_A]);
    await fails(A, `delete from public.sources`);
  });

  it("can mark an action done but not rewrite it", async () => {
    await as(A, `update public.actions set status = 'done', done_at = now()`);
    expect(await as(A, "select status from public.actions")).toEqual([{ status: "done" }]);
    await fails(A, `update public.actions set title = 'Something else'`);
  });

  it("only the owner renames a workspace, and nobody changes the plan", async () => {
    await as(MEMBER, `update public.workspaces set name = 'Renamed by member' where id = $1`, [WS_A]);
    expect((await db.query("select name from public.workspaces where id = $1", [WS_A])).rows).toEqual([{ name: "A" }]);
    await as(A, `update public.workspaces set name = 'Studio' where id = $1`, [WS_A]);
    expect((await db.query("select name from public.workspaces where id = $1", [WS_A])).rows).toEqual([{ name: "Studio" }]);
    await fails(A, `update public.workspaces set plan = 'pro' where id = $1`, [WS_A]);
  });

  it("cannot add themselves to another workspace", async () => {
    await fails(A, `insert into public.workspace_members values ($1, $2, 'owner')`, [WS_B, A]);
  });
});

describe("waitlist", () => {
  it("lets the public key add a signup and nothing else", async () => {
    await as(null, `insert into public.waitlist (email, product_url) values ('new@startup.io', 'startup.io')`);
    await fails(null, "select * from public.waitlist");
    await fails(null, "update public.waitlist set problem = 'x'");
    await fails(null, "delete from public.waitlist");
    await fails(null, "truncate public.waitlist");
  });

  it("gives signed-in users no access to the waitlist", async () => {
    await fails(A, "select * from public.waitlist");
    await fails(A, `insert into public.waitlist (email, product_url) values ('a@x.test', 'x.test')`);
  });

  it("counts real signups only", async () => {
    await db.query(`insert into public.waitlist (email, product_url) values ('test@example.com', 'example.com')`);
    await db.query(`insert into public.waitlist (email, product_url, is_test) values ('founder@gmail.test', 'x.io', true)`);
    const rows = await as<{ n: number }>(null, "select public.waitlist_count() as n");
    expect(rows).toEqual([{ n: 1 }]);
  });

  it("does not let the public key mark itself as a test signup", async () => {
    await fails(null, `insert into public.waitlist (email, product_url, is_test) values ('sneaky@startup.io', 'x.io', true)`);
  });
});

describe("scan task queue", () => {
  it("hands each queued task to only one worker, oldest first", async () => {
    const scan = await db.query<{ id: string }>(
      `insert into public.scans (workspace_id, brand_id) values ($1, $2) returning id`,
      [WS_A, BRAND_A]
    );
    const scanId = scan.rows[0].id;
    for (const [i, engine] of ["openai", "gemini", "perplexity"].entries()) {
      await db.query(
        `insert into public.scan_tasks (workspace_id, scan_id, prompt_text, engine, created_at)
         values ($1, $2, 'best icons?', $3, now() - ($4 || ' seconds')::interval)`,
        [WS_A, scanId, engine, String(30 - i)]
      );
    }
    const first = await db.query<{ engine: string; status: string; attempts: number }>(
      "select engine, status, attempts from public.claim_scan_tasks(2)"
    );
    expect(first.rows.map((r) => r.engine)).toEqual(["openai", "gemini"]);
    expect(first.rows.every((r) => r.status === "running" && r.attempts === 1)).toBe(true);
    const second = await db.query<{ engine: string }>("select engine from public.claim_scan_tasks(5)");
    expect(second.rows.map((r) => r.engine)).toEqual(["perplexity"]);
    expect((await db.query("select * from public.claim_scan_tasks(5)")).rows).toEqual([]);
  });

  it("picks up a task that a crashed worker left running", async () => {
    await db.query(`update public.scan_tasks set locked_at = now() - interval '10 minutes' where engine = 'openai'`);
    const again = await db.query<{ engine: string; attempts: number }>("select engine, attempts from public.claim_scan_tasks(5)");
    expect(again.rows).toEqual([{ engine: "openai", attempts: 2 }]);
  });

  it("lets members watch progress but not claim or change tasks", async () => {
    expect((await as(A, "select engine from public.scan_tasks")).length).toBe(3);
    expect(await as(B, "select engine from public.scan_tasks")).toEqual([]);
    await fails(A, "select * from public.claim_scan_tasks(1)");
    await fails(A, "update public.scan_tasks set status = 'done'");
  });
});

describe("source check queue", () => {
  it("claims pages never checked, skips ones being checked, and lets only the server claim", async () => {
    await db.query(`update public.sources set last_checked_at = now() where url like '%${WS_B}'`);
    const first = await db.query<{ url: string }>("select url from public.claim_sources(5)");
    expect(first.rows.map((r) => r.url)).toEqual([`https://list.test/${WS_A}`]);
    expect((await db.query("select * from public.claim_sources(5)")).rows).toEqual([]);
    await fails(A, "select * from public.claim_sources(1)");
  });
});

describe("data rules", () => {
  it("rejects values outside the allowed lists", async () => {
    await expect(
      db.query(`insert into public.scans (workspace_id, brand_id, status) values ($1, $2, 'paused')`, [WS_A, BRAND_A])
    ).rejects.toThrow();
  });

  it("deleting a workspace removes all of its data", async () => {
    await db.query("delete from public.workspaces where id = $1", [WS_B]);
    for (const table of ["brands", "scans", "answers", "sources", "citations", "actions", "usage_events"]) {
      const { rows } = await db.query<{ n: number }>(`select count(*)::int as n from public.${table} where workspace_id = $1`, [WS_B]);
      expect(rows[0].n, table).toBe(0);
    }
  });
});

describe("weekly digest settings", () => {
  it("lets the owner switch the weekly email off, but not a plain member", async () => {
    await as(MEMBER, `update public.workspaces set weekly_email = false where id = $1`, [WS_A]);
    expect((await db.query("select weekly_email from public.workspaces where id = $1", [WS_A])).rows).toEqual([{ weekly_email: true }]);
    await as(A, `update public.workspaces set weekly_email = false where id = $1`, [WS_A]);
    expect((await db.query("select weekly_email from public.workspaces where id = $1", [WS_A])).rows).toEqual([{ weekly_email: false }]);
  });

  it("keeps one weekly report per brand and week", async () => {
    await db.query(`insert into public.reports (workspace_id, brand_id, kind, week_of) values ($1, $2, 'weekly', '2026-11-30')`, [WS_A, BRAND_A]);
    await expect(
      db.query(`insert into public.reports (workspace_id, brand_id, kind, week_of) values ($1, $2, 'weekly', '2026-11-30')`, [WS_A, BRAND_A])
    ).rejects.toThrow();
    await db.query(`insert into public.reports (workspace_id, brand_id, kind, week_of) values ($1, $2, 'weekly', '2026-12-07')`, [WS_A, BRAND_A]);
  });
});

describe("billing", () => {
  /* WS_B was deleted in "data rules" above, so billing tests use a fresh workspace */
  const WS_C = "10000000-0000-4000-8000-00000000000c";
  const C = "00000000-0000-4000-8000-00000000000d";

  beforeAll(async () => {
    await db.exec(`
      insert into auth.users values ('${C}', 'c@x.test');
      insert into public.workspaces (id, name, owner_id) values ('${WS_C}', 'C', '${C}');
      insert into public.workspace_members (workspace_id, user_id, role) values ('${WS_C}', '${C}', 'owner');
    `);
  });

  it("lets members read their own subscription and nobody else's", async () => {
    await db.exec(`
      insert into public.subscriptions (workspace_id, subscription_id, plan, status)
      values ('${WS_A}', 'sub_a', 'starter', 'active'), ('${WS_C}', 'sub_c', 'pro', 'active');
    `);
    expect(await as(MEMBER, "select subscription_id from public.subscriptions")).toEqual([{ subscription_id: "sub_a" }]);
    expect(await as(C, "select subscription_id from public.subscriptions")).toEqual([{ subscription_id: "sub_c" }]);
    expect(await as(null, "select subscription_id from public.subscriptions").catch(() => [])).toEqual([]);
  });

  it("never lets a user write billing data or change their own plan", async () => {
    await fails(A, `update public.subscriptions set plan = 'pro' where workspace_id = '${WS_A}'`);
    await fails(A, `insert into public.subscriptions (workspace_id, status) values ('${WS_A}', 'active')`);
    await fails(A, `update public.workspaces set plan = 'pro' where id = '${WS_A}'`);
    await fails(A, "select * from public.billing_events");
    await fails(A, "insert into public.billing_events (id, type) values ('x', 'y')");
  });

  it("accepts 'none' as a plan and rejects unknown ones", async () => {
    await db.exec(`update public.workspaces set plan = 'none' where id = '${WS_C}'`);
    await expect(db.exec(`update public.workspaces set plan = 'gold' where id = '${WS_C}'`)).rejects.toThrow();
  });
});

describe("rate limiting", () => {
  it("allows up to the limit, then blocks within the same window", async () => {
    const call = () => db.query<{ check_rate_limit: boolean }>("select public.check_rate_limit('test', 'k1', 2, 60) as check_rate_limit");
    expect((await call()).rows[0].check_rate_limit).toBe(true);
    expect((await call()).rows[0].check_rate_limit).toBe(true);
    expect((await call()).rows[0].check_rate_limit).toBe(false);
  });

  it("keeps each key's count separate", async () => {
    const call = (key: string) => db.query<{ check_rate_limit: boolean }>(`select public.check_rate_limit('test', '${key}', 1, 60) as check_rate_limit`);
    expect((await call("a")).rows[0].check_rate_limit).toBe(true);
    expect((await call("b")).rows[0].check_rate_limit).toBe(true);
    expect((await call("a")).rows[0].check_rate_limit).toBe(false);
  });

  it("starts a fresh window once the old one has elapsed", async () => {
    await db.query("select public.check_rate_limit('test', 'k2', 1, 60)");
    expect((await db.query<{ check_rate_limit: boolean }>("select public.check_rate_limit('test', 'k2', 1, 60) as check_rate_limit")).rows[0].check_rate_limit).toBe(false);
    await db.query("update public.rate_limits set window_start = now() - interval '2 minutes' where bucket = 'test' and key = 'k2'");
    expect((await db.query<{ check_rate_limit: boolean }>("select public.check_rate_limit('test', 'k2', 1, 60) as check_rate_limit")).rows[0].check_rate_limit).toBe(true);
  });

  it("is off limits to signed-in users and anonymous requests", async () => {
    await fails(A, "select public.check_rate_limit('test', 'k3', 1, 60)");
    await fails(A, "select * from public.rate_limits");
    await fails(null, "select public.check_rate_limit('test', 'k3', 1, 60)");
  });
});
