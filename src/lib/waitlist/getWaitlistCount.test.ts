import { describe, expect, it, vi } from "vitest";
import { getWaitlistCount } from "./getWaitlistCount";

const config = { url: "https://db.example.com", key: "sb_publishable_test" };
const json = (value: unknown, status = 200) =>
  vi.fn(async () => new Response(JSON.stringify(value), { status }));

describe("getWaitlistCount", () => {
  it("returns the real count", async () => {
    expect(await getWaitlistCount(config, json(7))).toBe(7);
  });

  it("returns zero when nobody has joined", async () => {
    expect(await getWaitlistCount(config, json(0))).toBe(0);
  });

  it.each([[-1], [2.5], ["12"], [null]])("returns null for an odd value (%s)", async (value) => {
    expect(await getWaitlistCount(config, json(value))).toBeNull();
  });

  it("returns null when not configured or when the request fails", async () => {
    const quiet = vi.spyOn(console, "error").mockImplementation(() => {});
    expect(await getWaitlistCount({}, json(3))).toBeNull();
    expect(await getWaitlistCount(config, json({}, 500))).toBeNull();
    expect(await getWaitlistCount(config, vi.fn(async () => { throw new Error("offline"); }))).toBeNull();
    quiet.mockRestore();
  });
});
