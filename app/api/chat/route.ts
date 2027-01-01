import { ask, find } from "@/lib/server/chat";
import { addUsage, takeRun } from "@/lib/server/db";
import { offset, type ChatReply } from "@/lib/investigation";

export const maxDuration = 90;
/** Trần câu hỏi của cả app mỗi ngày (UTC). Số tạm. */
const DAILY = 50;

export async function POST(request: Request) {
  // Chỉ nhận yêu cầu từ chính trang của app.
  const origin = request.headers.get("origin");
  if (!origin || new URL(origin).host !== request.headers.get("host")) return new Response(null, { status: 403 });
  const body = (await request.json().catch(() => null)) as { id?: unknown; question?: unknown; mode?: unknown; tz?: unknown } | null;
  const id = typeof body?.id === "string" ? body.id : "";
  const question = typeof body?.question === "string" ? body.question.trim().slice(0, 500) : "";
  if (!/^[0-9a-f]{10,32}$/i.test(id) || !question) return new Response(null, { status: 400 });

  const tz = offset(body?.tz);

  try {
    if (!(await takeRun("chat", DAILY))) return Response.json({ ok: false, reason: "limit" } satisfies ChatReply);
    const { reply, used } = body?.mode === "find" ? await find(question, tz) : await ask(id, question, tz);
    if (used) await addUsage("chat", used.tokens, used.cost).catch(() => {});
    return Response.json(reply);
  } catch (e) {
    const used = (e as { used?: { tokens: number; cost: number } }).used;
    if (used) await addUsage("chat", used.tokens, used.cost).catch(() => {});
    console.error("chat failed:", e instanceof Error ? e.message : "unknown");
    return Response.json({ ok: false, reason: "unavailable" } satisfies ChatReply);
  }
}
