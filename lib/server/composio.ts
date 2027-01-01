import "server-only";
import { SOURCE_IDS, type SourceId } from "@/lib/sample/types";

/*
 * Các lệnh Composio app được phép gọi: liệt kê, mở trang cấp quyền, xóa kết nối.
 * Mọi lệnh đều gắn với mã phiên lấy từ cookie, không bao giờ từ dữ liệu trình duyệt gửi lên.
 */
const BASE = "https://backend.composio.dev/api/v3.1";

const config = (id: SourceId) => process.env[`COMPOSIO_AUTH_CONFIG_${id.toUpperCase()}`];

async function call<T>(path: string, init?: RequestInit, timeout = 15_000): Promise<T> {
  const key = process.env.COMPOSIO_API_KEY;
  if (!key) throw new Error("COMPOSIO_API_KEY is not set");
  const res = await fetch(BASE + path, { ...init, headers: { "x-api-key": key, "content-type": "application/json" }, cache: "no-store", signal: AbortSignal.timeout(timeout) });
  if (!res.ok) throw new Error(`Composio ${init?.method ?? "GET"} ${path.split("?")[0]} answered ${res.status}`);
  return res.json() as Promise<T>;
}

export type Account = { id: string; source: SourceId; status: string; createdAt: string };

/** Mọi kết nối của một phiên, mới nhất ở trước. */
export async function accounts(userId: string): Promise<Account[]> {
  const q = new URLSearchParams({ user_ids: userId, limit: "100", order_by: "created_at", order_direction: "desc" });
  type Item = { id: string; status: string; user_id?: string; created_at: string; auth_config: { id: string } };
  const { items } = await call<{ items: Item[] }>(`/connected_accounts?${q}`);
  return items.flatMap((a) => {
    // Bộ lọc của máy chủ Composio mà hỏng thì cũng không được lộ kết nối của người khác.
    if (a.user_id && a.user_id !== userId) return [];
    const source = SOURCE_IDS.find((s) => config(s) === a.auth_config.id);
    return source ? [{ id: a.id, source, status: a.status, createdAt: a.created_at }] : [];
  });
}

/** Địa chỉ trang cấp quyền do Composio dựng. */
export async function connectLink(userId: string, source: SourceId, callbackUrl: string) {
  const authConfig = config(source);
  if (!authConfig) throw new Error(`No auth config for ${source}`);
  const r = await call<{ redirect_url: string }>("/connected_accounts/link", { method: "POST", body: JSON.stringify({ auth_config_id: authConfig, user_id: userId, callback_url: callbackUrl }) });
  return r.redirect_url;
}

/** Xóa kết nối và thu hồi quyền ở nền tảng gốc. */
export async function remove(accountId: string) {
  await call(`/connected_accounts/${encodeURIComponent(accountId)}?revoke_on_delete=true`, { method: "DELETE" });
}

/** Đọc API của nền tảng bằng kết nối đã cấp. */
export async function read<T>(userId: string, accountId: string, url: string): Promise<T> {
  const r = await call<{ data: T; status: number }>("/tools/execute/proxy", { method: "POST", body: JSON.stringify({ connected_account_id: accountId, user_id: userId, endpoint: url, method: "GET" }) });
  if (r.status >= 400) throw new ReadError(r.status);
  return r.data;
}

/** Gửi một lệnh JSON tới nền tảng. Chỉ dùng để đăng ký theo dõi hộp thư. */
export async function command(userId: string, accountId: string, url: string, body: object) {
  const r = await call<{ status: number }>("/tools/execute/proxy", { method: "POST", body: JSON.stringify({ connected_account_id: accountId, user_id: userId, endpoint: url, method: "POST", body }) });
  if (r.status >= 400) throw new ReadError(r.status);
}

/** Gửi thư người dùng tự viết. Composio tự kéo thân từ `source`. */
export async function post(userId: string, accountId: string, url: string, source: string, contentType: string) {
  const r = await call<{ status: number }>("/tools/execute/proxy", {
    method: "POST",
    body: JSON.stringify({ connected_account_id: accountId, user_id: userId, endpoint: url, method: "POST", binary_body: { url: source, content_type: contentType } }),
  }, 90_000);
  if (r.status >= 400) throw new ReadError(r.status);
}

export class ReadError extends Error {
  constructor(readonly status: number) {
    super(`The platform answered ${status}`);
  }
}
