import { afterEach, describe, expect, it } from "vitest";
import { isAdminEmail } from "./isAdmin";

const prev = process.env.ADMIN_EMAILS;
afterEach(() => {
  process.env.ADMIN_EMAILS = prev;
});

describe("isAdminEmail", () => {
  it("matches a comma-separated, case-insensitive allowlist", () => {
    process.env.ADMIN_EMAILS = "Founder@Example.com, second@example.com";
    expect(isAdminEmail("founder@example.com")).toBe(true);
    expect(isAdminEmail("SECOND@EXAMPLE.COM")).toBe(true);
    expect(isAdminEmail("someone-else@example.com")).toBe(false);
    expect(isAdminEmail(null)).toBe(false);
    expect(isAdminEmail(undefined)).toBe(false);
  });

  it("refuses everyone when the list is empty or unset", () => {
    process.env.ADMIN_EMAILS = "";
    expect(isAdminEmail("founder@example.com")).toBe(false);
    delete process.env.ADMIN_EMAILS;
    expect(isAdminEmail("founder@example.com")).toBe(false);
  });
});
