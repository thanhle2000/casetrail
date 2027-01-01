import "server-only";
import { createPublicKey, verify } from "node:crypto";

/* Gmail → Pub/Sub → máy chủ → Supabase Realtime → trình duyệt. Tin gửi tiếp không mang nội dung hay địa chỉ thư. */

const CERTS = "https://www.googleapis.com/oauth2/v3/certs";
type Jwk = { kid: string; kty: string; n: string; e: string };

/** Yêu cầu có đúng là do subscription của mình đẩy tới không: chữ ký OIDC của Google, đúng người nhận và tài khoản dịch vụ. */
export async function fromPubSub(authorization: string | null, audience: string) {
  const account = process.env.GMAIL_PUSH_SERVICE_ACCOUNT;
  const [head, body, signature] = authorization?.replace(/^Bearer /, "").split(".") ?? [];
  if (!account || !head || !body || !signature) return false;
  try {
    const part = (v: string) => JSON.parse(Buffer.from(v, "base64url").toString("utf8"));
    const { kid, alg } = part(head);
    const claims = part(body);
    if (alg !== "RS256" || claims.aud !== audience || claims.email !== account || claims.email_verified !== true) return false;
    if (claims.iss !== "https://accounts.google.com" || !(claims.exp * 1000 > Date.now())) return false;
    const { keys } = (await (await fetch(CERTS, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000) })).json()) as { keys: Jwk[] };
    const key = keys.find((k) => k.kid === kid);
    if (!key) return false;
    return verify("RSA-SHA256", Buffer.from(`${head}.${body}`), createPublicKey({ key, format: "jwk" }), Buffer.from(signature, "base64url"));
  } catch {
    return false;
  }
}

/** Báo cho mọi trình duyệt đang mở rằng hộp thư có thay đổi. */
export async function announce() {
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("database is not configured");
  const res = await fetch(`${url}/realtime/v1/api/broadcast`, {
    method: "POST",
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
    headers: { apikey: key, "content-type": "application/json" },
    body: JSON.stringify({ messages: [{ topic: "mailbox", event: "changed", payload: {}, private: false }] }),
  });
  if (!res.ok) throw new Error(`realtime answered ${res.status}`);
}
