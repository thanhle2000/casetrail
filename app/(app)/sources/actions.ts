"use server";

import { headers } from "next/headers";
import { refresh } from "next/cache";
import { SOURCE_IDS, type SourceId } from "@/lib/sample/types";
import { accounts, connectLink, remove } from "@/lib/server/composio";
import { connections } from "@/lib/server/connections";
import { endSession, ensureSession, sessionId } from "@/lib/server/session";

/* Server Action gọi được bằng POST trực tiếp, nên mỗi hàm tự kiểm đầu vào và chỉ dùng phiên từ cookie. */
const isSource = (v: unknown): v is SourceId => SOURCE_IDS.includes(v as SourceId);
const fail = (where: string, e: unknown) => {
  console.error(`sources: ${where} failed:`, e instanceof Error ? e.message : "unknown");
  return { ok: false as const };
};

export async function readConnections() {
  return connections();
}

export async function startConnect(source: SourceId): Promise<{ ok: true; url: string } | { ok: false }> {
  if (!isSource(source)) return { ok: false };
  try {
    const user = await ensureSession();
    const origin = (await headers()).get("origin");
    if (!origin) return { ok: false };
    // Dọn lượt cấp quyền bỏ dở hoặc đã hết hạn của đúng nguồn này, để không tích lại.
    for (const a of await accounts(user)) if (a.source === source && a.status !== "ACTIVE") await remove(a.id);
    return { ok: true, url: await connectLink(user, source, `${origin}/sources?source=${source}`) };
  } catch (e) {
    return fail("connect", e);
  }
}

export async function disconnect(source: SourceId) {
  if (!isSource(source)) return { ok: false as const };
  try {
    const user = await sessionId();
    if (user) for (const a of await accounts(user)) if (a.source === source) await remove(a.id);
    refresh();
    return { ok: true as const };
  } catch (e) {
    return fail("disconnect", e);
  }
}

/** Ngắt mọi nguồn rồi bỏ phiên. Ngắt không được thì giữ phiên, để thử lại còn tìm ra kết nối. */
export async function deleteMyData() {
  try {
    const user = await sessionId();
    if (user) for (const a of await accounts(user)) await remove(a.id);
    await endSession();
    refresh();
    return { ok: true as const };
  } catch (e) {
    return fail("delete", e);
  }
}
