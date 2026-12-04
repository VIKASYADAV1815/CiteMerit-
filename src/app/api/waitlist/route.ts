import { after } from "next/server";
import { sendEmail } from "@/lib/email/send";
import { waitlistWelcome } from "@/lib/email/templates";
import { waitlistAlert } from "@/lib/weekly/digest";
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

export async function POST(request: Request) {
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
