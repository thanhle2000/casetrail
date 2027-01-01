"use server";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { saveFeedback, takeRun } from "@/lib/server/db";

/** Mỗi người 3 lần một ngày; trần chung chặn việc đổi địa chỉ mạng để gửi rác. */
const PER_VISITOR = 3;
const PER_APP = 50;

export async function sendFeedback(text: string): Promise<"sent" | "limit" | "error"> {
  const message = String(text).trim().slice(0, 2000);
  if (!message) return "error";
  try {
    // Không lưu địa chỉ mạng: chỉ dùng mã băm đổi theo ngày để đếm lượt.
    const ip = (await headers()).get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
    const day = new Date().toISOString().slice(0, 10);
    const who = createHash("sha256").update(`${ip}|${day}|${process.env.SUPABASE_SECRET_KEY}`).digest("hex").slice(0, 16);
    if (!(await takeRun(`feedback:${who}`, PER_VISITOR)) || !(await takeRun("feedback", PER_APP))) return "limit";
    await saveFeedback(message);
    return "sent";
  } catch (e) {
    console.error("feedback failed:", e instanceof Error ? e.message : "unknown");
    return "error";
  }
}
