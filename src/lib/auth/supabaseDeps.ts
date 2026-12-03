import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { MagicLinkDeps } from "./magicLink";
import type { WorkspaceDeps } from "./workspace";

/* The real database and Supabase Auth calls behind the sign-in logic. */

export function magicLinkDeps(admin: SupabaseClient, auth: SupabaseClient): MagicLinkDeps {
  return {
    isInvited: async (email) => {
      const { data, error } = await admin.from("invites").select("email").eq("email", email).maybeSingle();
      if (error) throw new Error(`invite lookup: ${error.message}`);
      return Boolean(data);
    },
    ensureUser: async (email) => {
      const { error } = await admin.auth.admin.createUser({ email, email_confirm: true });
      if (error && error.code !== "email_exists") throw new Error(`create user: ${error.message}`);
    },
    sendLink: async (email, redirectTo) => {
      const { error } = await auth.auth.signInWithOtp({
        email,
        options: { shouldCreateUser: false, emailRedirectTo: redirectTo },
      });
      if (error) throw new Error(`send link: ${error.message}`);
    },
  };
}

export function workspaceDeps(admin: SupabaseClient): WorkspaceDeps {
  return {
    findWorkspaceId: async (userId) => {
      const { data, error } = await admin
        .from("workspace_members")
        .select("workspace_id")
        .eq("user_id", userId)
        .order("created_at")
        .limit(1)
        .maybeSingle();
      if (error) throw new Error(`find workspace: ${error.message}`);
      return data?.workspace_id ?? null;
    },
    createWorkspace: async (userId, name) => {
      const { data, error } = await admin
        .from("workspaces")
        .insert({ name, owner_id: userId })
        .select("id")
        .single();
      if (error) throw new Error(`create workspace: ${error.message}`);
      const { error: memberError } = await admin
        .from("workspace_members")
        .insert({ workspace_id: data.id, user_id: userId, role: "owner" });
      if (memberError) throw new Error(`add owner: ${memberError.message}`);
      return data.id as string;
    },
    markInviteAccepted: async (email) => {
      const { error } = await admin
        .from("invites")
        .update({ accepted_at: new Date().toISOString() })
        .eq("email", email)
        .is("accepted_at", null);
      if (error) throw new Error(`accept invite: ${error.message}`);
    },
  };
}
