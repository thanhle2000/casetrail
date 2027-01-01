import { sendReply } from "@/lib/server/reply";

export const maxDuration = 120;

export async function POST(request: Request) {
  // Chỉ nhận yêu cầu từ chính trang của app.
  const origin = request.headers.get("origin");
  if (!origin || new URL(origin).host !== request.headers.get("host")) return new Response(null, { status: 403 });
  const body = (await request.json().catch(() => null)) as Record<string, unknown> | null;
  if (!body) return new Response(null, { status: 400 });
  return Response.json(await sendReply(body));
}
