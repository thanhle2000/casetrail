import { takeRun } from "@/lib/server/db";
import { search } from "@/lib/server/search";
import { offset, RECORD_ID, type SearchEvent } from "@/lib/investigation";

// Tìm ở bốn nguồn rồi chờ model trả lời.
export const maxDuration = 150;
/** Trần lượt tìm của cả app mỗi ngày (UTC): app mở công khai và hạn mức Composio có giới hạn. */
const DAILY = 50;

/** Trả về từng dòng JSON để giao diện hiện tiến độ theo nguồn. */
export async function POST(request: Request) {
  // Chỉ nhận yêu cầu từ chính trang của app, không cho trang khác bắt trình duyệt người xem gọi hộ.
  const origin = request.headers.get("origin");
  if (!origin || new URL(origin).host !== request.headers.get("host")) return new Response(null, { status: 403 });
  const body = (await request.json().catch(() => null)) as { id?: unknown; exclude?: unknown; tz?: unknown } | null;
  const exclude = (Array.isArray(body?.exclude) ? body.exclude : []).filter((x): x is string => typeof x === "string" && RECORD_ID.test(x)).slice(0, 100);
  const id = typeof body?.id === "string" ? body.id : "";
  if (!/^[0-9a-f]{10,32}$/i.test(id)) return new Response(null, { status: 400 });

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      let open = true;
      const send = (e: SearchEvent) => {
        if (!open) return;
        try { controller.enqueue(encoder.encode(`${JSON.stringify(e)}\n`)); } catch { open = false; }
      };
      try {
        if (!(await takeRun("search", DAILY))) send({ type: "error", reason: "limit" });
        else await search(id, send, request.signal, exclude, offset(body?.tz));
      } catch (e) {
        console.error("search: failed:", e instanceof Error ? e.message : "unknown");
        send({ type: "error", reason: "unavailable" });
      }
      try { controller.close(); } catch {}
    },
  });
  return new Response(stream, { headers: { "content-type": "application/x-ndjson", "cache-control": "no-store" } });
}
