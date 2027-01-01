import "server-only";
import { createPublicKey, verify } from "node:crypto";

/* Gmail → Pub/Sub → máy chủ → Supabase Realtime → trình duyệt. Tin gửi tiếp không mang nội dung hay địa chỉ thư. */

const CERTS = "https://www.googleapis.com/oauth2/v3/certs";
type Jwk = { kid: string; kty: string; n: string; e: string };

/** Yêu cầu có đúng là do subscription của mình đẩy tới không: chữ ký OIDC của Google, đúng người nhận và tài khoản dịch vụ.
 *  Trả về `null` khi đúng, còn không là lý do từ chối (để ghi log, không chứa token). */
export async function refusal(authorization: string | null, audience: string) {
  const account = process.env.GMAIL_PUSH_SERVICE_ACCOUNT;
  const [head, body, signature] = authorization?.replace(/^Bearer /, "").split(".") ?? [];
  if (!account) return "no service account configured";
  if (!head || !body || !signature) return "no signed token";
  try {
    const part = (v: string) => JSON.parse(Buffer.from(v, "base64url").toString("utf8"));
    const { kid, alg } = part(head);
    const claims = part(body);
    if (alg !== "RS256") return "unexpected algorithm";
    if (claims.aud !== audience) return "wrong audience";
    if (claims.email !== account || claims.email_verified !== true) return "wrong service account";
    if (claims.iss !== "https://accounts.google.com") return "wrong issuer";
    if (!(claims.exp * 1000 > Date.now())) return "expired token";
    const { keys } = (await (await fetch(CERTS, { next: { revalidate: 3600 }, signal: AbortSignal.timeout(8000) })).json()) as { keys: Jwk[] };
    const key = keys.find((k) => k.kid === kid);
    if (!key) return "unknown signing key";
    return verify("RSA-SHA256", Buffer.from(`${head}.${body}`), createPublicKey({ key, format: "jwk" }), Buffer.from(signature, "base64url")) ? null : "bad signature";
  } catch (e) {
    return `check failed: ${e instanceof Error ? e.name : "unknown"}`;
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
