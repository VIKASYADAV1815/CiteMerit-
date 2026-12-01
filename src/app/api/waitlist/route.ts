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
  return Response.json(result.body, { status: result.status });
}
