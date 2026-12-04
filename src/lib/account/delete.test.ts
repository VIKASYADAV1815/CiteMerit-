import { describe, expect, it } from "vitest";
import { matchesConfirmation, NO_BRAND_PHRASE } from "./delete";

describe("matchesConfirmation", () => {
  it("matches the domain case- and space-insensitively, and nothing else", () => {
    expect(matchesConfirmation("snapicon.dev", "snapicon.dev")).toBe(true);
    expect(matchesConfirmation(" Snapicon.Dev ", "snapicon.dev")).toBe(true);
    expect(matchesConfirmation("snapicon", "snapicon.dev")).toBe(false);
    expect(matchesConfirmation("", "snapicon.dev")).toBe(false);
    expect(matchesConfirmation(undefined, "snapicon.dev")).toBe(false);
    expect(matchesConfirmation(123, "snapicon.dev")).toBe(false);
  });

  it("falls back to a fixed phrase before there is a brand to name", () => {
    expect(matchesConfirmation(NO_BRAND_PHRASE, null)).toBe(true);
    expect(matchesConfirmation("Delete My Account", undefined)).toBe(true);
    expect(matchesConfirmation("", null)).toBe(false);
    expect(matchesConfirmation("snapicon.dev", null)).toBe(false);
  });
});
