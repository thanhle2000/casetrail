"use server";

import { headers } from "next/headers";
import { refresh } from "next/cache";
import { SOURCE_IDS, type SourceId } from "@/lib/sample/types";
import { accounts, connectLink, remove } from "@/lib/server/composio";
import { connections } from "@/lib/server/connections";
import { deleteStored } from "@/lib/server/db";
import { USER_ID } from "@/lib/server/session";

/* Server Action gọi được bằng POST trực tiếp, nên mỗi hàm tự kiểm đầu vào và mã tài khoản chỉ lấy ở máy chủ. */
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
    const origin = (await headers()).get("origin");
    if (!origin) return { ok: false };
    // Dọn lượt cấp quyền bỏ dở hoặc đã hết hạn của đúng nguồn này, để không tích lại.
    for (const a of await accounts(USER_ID)) if (a.source === source && a.status !== "ACTIVE") await remove(a.id);
    return { ok: true, url: await connectLink(USER_ID, source, `${origin}/sources?source=${source}`) };
  } catch (e) {
    return fail("connect", e);
  }
}

export async function disconnect(source: SourceId) {
  if (!isSource(source)) return { ok: false as const };
  try {
    for (const a of await accounts(USER_ID)) if (a.source === source) await remove(a.id);
    refresh();
    return { ok: true as const };
  } catch (e) {
    return fail("disconnect", e);
  }
}

/** Xóa những gì app đã lưu rồi ngắt mọi nguồn của tài khoản chung. */
export async function deleteMyData() {
  try {
    await deleteStored();
    for (const a of await accounts(USER_ID)) await remove(a.id);
    refresh();
    return { ok: true as const };
  } catch (e) {
    return fail("delete", e);
  }
}
