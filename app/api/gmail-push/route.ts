import { announce, refusal } from "@/lib/server/push";

/* Pub/Sub gọi vào đây mỗi khi hộp thư đổi. Thân tin không được dùng: trình duyệt tự đọc lại hộp thư. */
export async function POST(request: Request) {
  const refused = await refusal(request.headers.get("authorization"), `https://${request.headers.get("host")}/api/gmail-push`);
  if (refused) {
    console.warn("gmail push refused:", refused);
    return new Response(null, { status: 403 });
  }
  try {
    await announce();
    console.info("gmail push accepted");
  } catch (e) {
    console.error("gmail push failed:", e instanceof Error ? e.message : "unknown");
    return new Response(null, { status: 500 });
  }
  return new Response(null, { status: 204 });
}
