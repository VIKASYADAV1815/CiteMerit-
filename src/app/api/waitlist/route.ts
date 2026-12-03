import { after } from "next/server";
import { sendEmail } from "@/lib/email/send";
import { waitlistWelcome } from "@/lib/email/templates";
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
    after(() => sendEmail(joined.email, waitlistWelcome(joined.productUrl)).then(() => undefined));
  }

  return Response.json(result.body, { status: result.status });
}
