import { describe, expect, it } from "vitest";
import { change } from "./compare";
import { waitlistAlert, weeklyDigest } from "./digest";
import { unsubscribeUrl, verifyUnsubscribe } from "./unsubscribe";

const comparison = {
  namedRate: change(10, 30, 5),
  listsYou: change(1, 2),
  gaps: change(3, 2),
  readiness: change(89, 100),
  closedGaps: ["withicons.com"],
  newGaps: [],
  questionsWon: ["best icons?"],
  questionsLost: [],
};

describe("weeklyDigest", () => {
  const email = weeklyDigest({
    brandName: "Snapicon",
    answers: 24,
    named: 7,
    comparison,
    actions: [{ title: "Get Snapicon onto uigoodies.com", why: "Cited in 2 answers." }],
    unsubscribeUrl: "https://www.citemerit.com/api/email/unsubscribe?w=x&t=y",
  });

  it("states the numbers plainly, including the trend caveat", () => {
    expect(email.subject).toBe("Snapicon: named in 7 of 24 AI answers this week");
    expect(email.text).toContain("Named in AI answers: 30%, up from 10%");
    expect(email.text).toContain("Source gaps: 2, down from 3");
    expect(email.text).toContain('Now named for: "best icons?"');
    expect(email.text).toContain("withicons.com no longer leaves you out");
    expect(email.text).toContain("look at the trend over a few weeks");
  });

  it("lists the week's actions and an unsubscribe link in both versions", () => {
    expect(email.html).toContain("Get Snapicon onto uigoodies.com. Cited in 2 answers.");
    expect(email.html).toContain("Stop the weekly email");
    expect(email.html).toContain("https://www.citemerit.com/api/email/unsubscribe?w=x&amp;t=y");
    expect(email.text).toContain("Stop the weekly email: https://www.citemerit.com/api/email/unsubscribe?w=x&t=y");
  });
});

describe("waitlistAlert", () => {
  it("escapes what the visitor typed", () => {
    const email = waitlistAlert({ email: "a@b.io", productUrl: "<b>x</b>.io", problem: "", total: 3 });
    expect(email.subject).toBe("Waitlist: a@b.io");
    expect(email.html).toContain("&lt;b&gt;x&lt;/b&gt;.io");
    expect(email.text).toContain("3 people are waiting now.");
    expect(email.text).toContain("Problem: (not given)");
  });
});

describe("unsubscribe links", () => {
  it("verify only with the right workspace and secret", () => {
    const url = new URL(unsubscribeUrl("ws-1", "secret"));
    const token = url.searchParams.get("t")!;
    expect(url.searchParams.get("w")).toBe("ws-1");
    expect(verifyUnsubscribe("ws-1", token, "secret")).toBe(true);
    expect(verifyUnsubscribe("ws-2", token, "secret")).toBe(false);
    expect(verifyUnsubscribe("ws-1", token, "other")).toBe(false);
    expect(verifyUnsubscribe("ws-1", token, undefined)).toBe(false);
    expect(verifyUnsubscribe("ws-1", "short", "secret")).toBe(false);
  });
});
