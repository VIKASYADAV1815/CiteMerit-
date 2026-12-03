import { describe, expect, it, vi } from "vitest";
import { normaliseEmail, requestMagicLink, safeNext, SENT_MESSAGE } from "./magicLink";
import { ensureWorkspace, workspaceName } from "./workspace";

function deps(invited: string[]) {
  return {
    isInvited: vi.fn(async (email: string) => invited.includes(email)),
    ensureUser: vi.fn(async () => {}),
    sendLink: vi.fn(async () => {}),
  };
}

describe("requestMagicLink", () => {
  it("sends a link to an invited email, cleaned up", async () => {
    const d = deps(["founder@startup.io"]);
    const result = await requestMagicLink("  Founder@Startup.io ", "https://www.citemerit.com/", d);
    expect(result).toEqual({ ok: true, message: SENT_MESSAGE });
    expect(d.ensureUser).toHaveBeenCalledWith("founder@startup.io");
    expect(d.sendLink).toHaveBeenCalledWith("founder@startup.io", "https://www.citemerit.com/auth/callback?next=/dashboard");
  });

  it("gives the same answer to an email that is not invited, without sending or creating anything", async () => {
    const d = deps([]);
    expect(await requestMagicLink("stranger@x.io", "https://www.citemerit.com", d)).toEqual({ ok: true, message: SENT_MESSAGE });
    expect(d.ensureUser).not.toHaveBeenCalled();
    expect(d.sendLink).not.toHaveBeenCalled();
  });

  it("rejects a bad email before looking anything up", async () => {
    const d = deps([]);
    expect((await requestMagicLink("nope", "https://x", d)).ok).toBe(false);
    expect(d.isInvited).not.toHaveBeenCalled();
  });

  it("reports a failure without details", async () => {
    const d = deps(["a@b.io"]);
    d.sendLink.mockRejectedValueOnce(new Error("email_address_not_authorized"));
    const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
    const result = await requestMagicLink("a@b.io", "https://x", d);
    expect(result.ok).toBe(false);
    expect(result.message).not.toContain("authorized");
    quiet.mockRestore();
  });
});

describe("helpers", () => {
  it("normalises emails", () => {
    expect(normaliseEmail(" A@B.io ")).toBe("a@b.io");
    expect(normaliseEmail(42)).toBeNull();
  });

  it.each([
    ["/dashboard/settings", "/dashboard/settings"],
    ["//evil.com", "/dashboard"],
    ["https://evil.com", "/dashboard"],
    ["/\\evil.com", "/dashboard"],
    [null, "/dashboard"],
  ])("keeps only same-site paths after sign-in (%s)", (input, expected) => {
    expect(safeNext(input)).toBe(expected);
  });
});

describe("ensureWorkspace", () => {
  const make = (existing: string | null) => ({
    findWorkspaceId: vi.fn(async () => existing),
    createWorkspace: vi.fn(async () => "new-ws"),
    markInviteAccepted: vi.fn(async () => {}),
  });

  it("creates a workspace on first sign-in and marks the invite used", async () => {
    const d = make(null);
    expect(await ensureWorkspace({ id: "u1", email: "Founder@Startup.io" }, d)).toBe("new-ws");
    expect(d.createWorkspace).toHaveBeenCalledWith("u1", "Founder's workspace");
    expect(d.markInviteAccepted).toHaveBeenCalledWith("founder@startup.io");
  });

  it("reuses the existing workspace afterwards", async () => {
    const d = make("ws-1");
    expect(await ensureWorkspace({ id: "u1", email: "a@b.io" }, d)).toBe("ws-1");
    expect(d.createWorkspace).not.toHaveBeenCalled();
  });

  it("builds a safe workspace name", () => {
    expect(workspaceName("vikas.web365@gmail.com")).toBe("vikas web365's workspace");
    expect(workspaceName("@x.io")).toBe("My workspace");
  });
});
