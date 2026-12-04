import { after, type NextRequest } from "next/server";
import { sendEmail } from "@/lib/email/send";
import { waitlistWelcome } from "@/lib/email/templates";
import { clientIp, RATE_LIMITS, withinRateLimit } from "@/lib/ratelimit/check";
import { waitlistAlert } from "@/lib/weekly/digest";
import { createAdminClient } from "@/lib/supabase/server";
import { getWaitlistCount } from "@/lib/waitlist/getWaitlistCount";
import { handleWaitlist } from "@/lib/waitlist/handleWaitlist";

export const dynamic = "force-dynamic";

const config = () => ({
  url: process.env.SUPABASE_URL,
  key: process.env.SUPABASE_ANON_KEY,
});

export async function GET() {
  const count = await getWaitlistCount(config());
  return Response.json(
    { count },
    { headers: { "Cache-Control": "no-store" } }
  );
}

export async function POST(request: NextRequest) {
  /* The secret key may not be configured yet; the waitlist must keep working either way,
     so a missing key (or any rate-limit problem) is treated the same as "allowed". */
  const allowed = await withinRateLimit(createAdminClient, "waitlist", clientIp(request.headers), RATE_LIMITS.waitlistByIp);
  if (!allowed) return Response.json({ ok: false, error: "Too many requests. Please try again in a few minutes." }, { status: 429 });

  const input = await request.json().catch(() => null);
  const result = await handleWaitlist(input, config());

  /* Welcome email only for a first-time signup, sent after the reply so the form stays fast.
     A repeat signup gets no email, so the form cannot be used to flood someone's inbox. */
  const joined = result.joined;
  if (joined) {
    after(async () => {
      await sendEmail(joined.email, waitlistWelcome(joined.productUrl));
      /* Tells the founder about each new signup, with the live count */
      const alertTo = process.env.WAITLIST_ALERT_TO;
      if (alertTo) {
        const total = await getWaitlistCount(config()).catch(() => null);
        await sendEmail(alertTo, waitlistAlert({ ...joined, total }));
      }
    });
  }

  return Response.json(result.body, { status: result.status });
}
