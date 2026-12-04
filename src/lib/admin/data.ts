import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";

/*
 * Everything the admin page shows. Uses the admin client (it is only reachable by an admin
 * email, checked in middleware and again in the page itself). Real counts only: usage_events
 * does not store a dollar cost yet (see src/lib/scan/supabaseRepo.ts), so this reports answers,
 * tokens and search calls instead of making up a price.
 */

export interface InviteRow {
  email: string;
  note: string | null;
  invitedAt: string;
  acceptedAt: string | null;
}

export interface WaitlistSignup {
  email: string;
  productUrl: string;
  problem: string | null;
  createdAt: string;
}

export interface WorkspaceUsageRow {
  id: string;
  name: string;
  domain: string | null;
  plan: string | null;
  scansThisMonth: number;
  answersThisMonth: number;
  inputTokensThisMonth: number;
  outputTokensThisMonth: number;
  searchCallsThisMonth: number;
}

export interface AdminOverview {
  invites: InviteRow[];
  waitlistTotal: number;
  waitlistRecent: WaitlistSignup[];
  workspaces: WorkspaceUsageRow[];
}

function monthStartIso(now = new Date()): string {
  return new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
}

export async function loadAdminOverview(admin: SupabaseClient, now = new Date()): Promise<AdminOverview> {
  const since = monthStartIso(now);

  const [invites, waitlistCount, waitlistRecent, workspaces, brands, scans, usage] = await Promise.all([
    admin.from("invites").select("email, note, invited_at, accepted_at").order("invited_at", { ascending: false }),
    admin.from("waitlist").select("id", { count: "exact", head: true }).eq("is_test", false),
    admin
      .from("waitlist")
      .select("email, product_url, problem, created_at")
      .eq("is_test", false)
      .order("created_at", { ascending: false })
      .limit(20),
    admin.from("workspaces").select("id, name, plan").order("created_at"),
    admin.from("brands").select("workspace_id, domain").order("created_at"),
    admin.from("scans").select("workspace_id").gte("created_at", since),
    admin.from("usage_events").select("workspace_id, input_tokens, output_tokens, search_calls").gte("created_at", since),
  ]);

  const domainByWorkspace = new Map<string, string>();
  for (const b of brands.data ?? []) if (!domainByWorkspace.has(b.workspace_id)) domainByWorkspace.set(b.workspace_id, b.domain);

  const scansByWorkspace = new Map<string, number>();
  for (const s of scans.data ?? []) scansByWorkspace.set(s.workspace_id, (scansByWorkspace.get(s.workspace_id) ?? 0) + 1);

  const usageByWorkspace = new Map<string, { answers: number; inputTokens: number; outputTokens: number; searchCalls: number }>();
  for (const u of usage.data ?? []) {
    const row = usageByWorkspace.get(u.workspace_id) ?? { answers: 0, inputTokens: 0, outputTokens: 0, searchCalls: 0 };
    row.answers += 1;
    row.inputTokens += u.input_tokens ?? 0;
    row.outputTokens += u.output_tokens ?? 0;
    row.searchCalls += u.search_calls ?? 0;
    usageByWorkspace.set(u.workspace_id, row);
  }

  return {
    invites: (invites.data ?? []).map((i) => ({ email: i.email, note: i.note, invitedAt: i.invited_at, acceptedAt: i.accepted_at })),
    waitlistTotal: waitlistCount.count ?? 0,
    waitlistRecent: (waitlistRecent.data ?? []).map((w) => ({
      email: w.email,
      productUrl: w.product_url,
      problem: w.problem,
      createdAt: w.created_at,
    })),
    workspaces: (workspaces.data ?? []).map((w) => {
      const u = usageByWorkspace.get(w.id);
      return {
        id: w.id,
        name: w.name,
        domain: domainByWorkspace.get(w.id) ?? null,
        plan: w.plan,
        scansThisMonth: scansByWorkspace.get(w.id) ?? 0,
        answersThisMonth: u?.answers ?? 0,
        inputTokensThisMonth: u?.inputTokens ?? 0,
        outputTokensThisMonth: u?.outputTokens ?? 0,
        searchCallsThisMonth: u?.searchCalls ?? 0,
      };
    }),
  };
}
