/* First sign-in: mark the invite as used and give the person a workspace of their own. */

export interface WorkspaceDeps {
  findWorkspaceId: (userId: string) => Promise<string | null>;
  createWorkspace: (userId: string, name: string) => Promise<string>;
  markInviteAccepted: (email: string) => Promise<void>;
}

export function workspaceName(email: string): string {
  const local = email.split("@")[0]?.replace(/[^a-z0-9]+/gi, " ").trim();
  return local ? `${local.slice(0, 60)}'s workspace` : "My workspace";
}

export async function ensureWorkspace(
  user: { id: string; email: string },
  deps: WorkspaceDeps
): Promise<string> {
  await deps.markInviteAccepted(user.email.toLowerCase());
  return (await deps.findWorkspaceId(user.id)) ?? (await deps.createWorkspace(user.id, workspaceName(user.email)));
}
