import "server-only";
import { randomUUID } from "node:crypto";

/* Kho tệp riêng tư ở Supabase. Trình duyệt tải thẳng lên bằng địa chỉ có chữ ký vì Vercel chỉ nhận thân yêu cầu dưới 4,5 MB. */
const BUCKET = "attachments";
const PATH = /^(pending|notes)\/[0-9a-f-]{36}\/\d{1,2}$/;

export const isPath = (v: unknown, folder: "pending" | "notes"): v is string => typeof v === "string" && PATH.test(v) && v.startsWith(`${folder}/`);

async function storage(path: string, init: RequestInit = {}) {
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("storage is not configured");
  const res = await fetch(`${url}/storage/v1${path}`, { ...init, cache: "no-store", signal: AbortSignal.timeout(30_000), headers: { apikey: key, authorization: `Bearer ${key}`, ...init.headers } });
  if (!res.ok) throw new Error(`storage answered ${res.status}`);
  return res;
}
const json = (body: unknown): RequestInit => ({ method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body) });

/** Địa chỉ tải lên, mỗi tệp một cái. Đường dẫn do máy chủ đặt. */
export async function uploadUrls(folder: "pending" | "notes", count: number) {
  const id = randomUUID();
  return Promise.all(Array.from({ length: count }, async (_, i) => {
    const path = `${folder}/${id}/${i}`;
    const { url } = (await (await storage(`/object/upload/sign/${BUCKET}/${path}`, { method: "POST" })).json()) as { url: string };
    return { path, url: `${process.env.SUPABASE_URL}/storage/v1${url}` };
  }));
}

export async function download(path: string) {
  const res = await storage(`/object/authenticated/${BUCKET}/${path}`);
  return { data: Buffer.from(await res.arrayBuffer()), type: res.headers.get("content-type") ?? "application/octet-stream" };
}

/** Giữ tạm một thư đã dựng để nền tảng kéo về qua địa chỉ có chữ ký, vì thân yêu cầu tới Composio bị giới hạn cỡ. */
export async function hold(data: string) {
  const path = `pending/${randomUUID()}/0`;
  await storage(`/object/${BUCKET}/${path}`, { method: "POST", headers: { "content-type": "application/octet-stream" }, body: data });
  const { signedURL } = (await (await storage(`/object/sign/${BUCKET}/${path}`, json({ expiresIn: 600 }))).json()) as { signedURL: string };
  return { path, url: `${process.env.SUPABASE_URL}/storage/v1${signedURL}` };
}

/** Đường tải xuống dùng được trong một giờ. `null` là không ký được. */
export async function downloadUrl(path: string, name: string) {
  try {
    const { signedURL } = (await (await storage(`/object/sign/${BUCKET}/${path}`, json({ expiresIn: 3600 }))).json()) as { signedURL: string };
    return `${process.env.SUPABASE_URL}/storage/v1${signedURL}&download=${encodeURIComponent(name)}`;
  } catch {
    return null;
  }
}

export async function removeFiles(paths: string[]) {
  if (!paths.length) return;
  await storage(`/object/${BUCKET}`, { ...json({ prefixes: paths }), method: "DELETE" });
}
