import { handleWaitlist } from "@/lib/waitlist/handleWaitlist";

export async function POST(request: Request) {
  const input = await request.json().catch(() => null);
  const result = await handleWaitlist(input, {
    url: process.env.SUPABASE_URL,
    key: process.env.SUPABASE_ANON_KEY,
  });
  return Response.json(result.body, { status: result.status });
}
