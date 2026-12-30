import "server-only";
import { randomUUID } from "node:crypto";
import { cookies } from "next/headers";

/* Phiên của một người xem: mã ngẫu nhiên trong cookie httpOnly. Cũng là `user_id` ở Composio. */
const NAME = "inv_sid";
const DAYS = 7;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/;

export async function sessionId() {
  const v = (await cookies()).get(NAME)?.value;
  return v && UUID.test(v) ? v : null;
}

/** Chỉ gọi được trong Server Action: tạo phiên nếu chưa có và gia hạn thêm 7 ngày. */
export async function ensureSession() {
  const id = (await sessionId()) ?? randomUUID();
  (await cookies()).set(NAME, id, { httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production", path: "/", maxAge: DAYS * 86400 });
  return id;
}

export async function endSession() {
  (await cookies()).delete(NAME);
}
