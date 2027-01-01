import "server-only";
import { randomUUID } from "node:crypto";
import { EMAIL, MAX_BYTES, MAX_CC, MAX_FILES, MAX_TEXT, type ReplyResult, type Upload } from "@/lib/reply";
import { ReadError } from "./composio";
import { takeRun } from "./db";
import { download, isPath, removeFiles } from "./files";
import { replyTarget } from "./gmail";

/* Gửi một thư trả lời do người dùng tự viết, trong đúng chuỗi của ticket. Người nhận chính là khách mở chuỗi,
 * lấy từ hộp thư chứ không từ trình duyệt. AI không gọi được hàm này. */

/** Trần số thư của cả app mỗi ngày (UTC). */
const DAILY = 20;

const b64 = (data: Buffer | string) => Buffer.from(data).toString("base64").replace(/.{76}/g, "$&\r\n");
const clean = (v: string) => v.replace(/[\r\n]+/g, " ").trim();
/** Tiêu đề có chữ ngoài ASCII phải mã hóa, mỗi đoạn không quá dài. */
const word = (v: string) => (/^[\x20-\x7e]*$/.test(v) ? v : (v.match(/.{1,30}/gu) ?? []).map((p) => `=?UTF-8?B?${Buffer.from(p).toString("base64")}?=`).join("\r\n "));
const escape = (v: string) => v.replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
const BOLD = /\*\*([^*\n]+)\*\*/g, ITALIC = /(?<![\w*])\*([^*\n]+)\*(?![\w*])/g;

const plain = (text: string) => text.replace(BOLD, "$1").replace(ITALIC, "$1");
const html = (text: string) => `<div>${escape(text).replace(BOLD, "<strong>$1</strong>").replace(ITALIC, "<em>$1</em>")
  .replace(/https?:\/\/[^\s<)]+/g, '<a href="$&">$&</a>').replace(/\n/g, "<br>\r\n")}</div>`;

function part(type: string, content: Buffer | string, extra: string[] = []) {
  return [`Content-Type: ${type}`, "Content-Transfer-Encoding: base64", ...extra, "", b64(content)].join("\r\n");
}
function multipart(kind: string, parts: string[]) {
  const boundary = randomUUID();
  return { type: `multipart/${kind}; boundary="${boundary}"`, body: `${parts.map((p) => `--${boundary}\r\n${p}`).join("\r\n")}\r\n--${boundary}--` };
}

export async function sendReply(input: { id?: unknown; text?: unknown; cc?: unknown; files?: unknown }): Promise<ReplyResult> {
  const id = typeof input.id === "string" ? input.id : "";
  const text = typeof input.text === "string" ? input.text.replace(/\r\n/g, "\n").trim() : "";
  const cc = Array.isArray(input.cc) ? input.cc : [];
  const files = (Array.isArray(input.files) ? input.files : []) as Upload[];
  const pending = files.map((f) => f?.path).filter((p) => isPath(p, "pending"));
  try {
    if (!/^[0-9a-f]{10,32}$/i.test(id) || text.length > MAX_TEXT || (!text && !files.length)) return { ok: false, reason: "invalid" };
    if (cc.length > MAX_CC || !cc.every((x) => typeof x === "string" && x.length <= 200 && EMAIL.test(x))) return { ok: false, reason: "invalid" };
    if (files.length > MAX_FILES || pending.length !== files.length || !files.every((f) => typeof f.name === "string")) return { ok: false, reason: "files" };

    const target = await replyTarget(id);
    if (!target) return { ok: false, reason: "mailbox" };
    if (!(await takeRun("send", DAILY))) return { ok: false, reason: "limit" };

    const attached = await Promise.all(files.map(async (f) => ({ name: clean(f.name).slice(0, 200) || "file", ...(await download(f.path)) })));
    if (attached.reduce((n, a) => n + a.data.length, 0) > MAX_BYTES) return { ok: false, reason: "files" };

    const alternative = multipart("alternative", [part('text/plain; charset="UTF-8"', plain(text)), part('text/html; charset="UTF-8"', html(text))]);
    const mixed = multipart("mixed", [
      `Content-Type: ${alternative.type}\r\n\r\n${alternative.body}`,
      ...attached.map((a) => part(`${/^[\w.+-]+\/[\w.+-]+$/.test(a.type) ? a.type : "application/octet-stream"}`, a.data, [`Content-Disposition: attachment; filename*=UTF-8''${encodeURIComponent(a.name).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16)}`)}`])),
    ]);
    const subject = clean(target.subject);
    const message = [
      `To: ${target.to}`,
      ...(cc.length ? [`Cc: ${(cc as string[]).join(",\r\n ")}`] : []),
      `Subject: ${word(/^re:/i.test(subject) ? subject : `Re: ${subject}`)}`,
      ...(target.messageId ? [`In-Reply-To: ${target.messageId}`, `References: ${target.references}`] : []),
      "MIME-Version: 1.0",
      `Content-Type: ${mixed.type}`,
      "",
      mixed.body,
    ].join("\r\n");

    await target.send(message);
    return { ok: true };
  } catch (e) {
    console.error("reply failed:", e instanceof Error ? e.message : "unknown");
    return { ok: false, reason: e instanceof ReadError && (e.status === 403 || e.status === 401) ? "permission" : "error" };
  } finally {
    await removeFiles(pending).catch(() => console.error("reply: temporary files weren't removed"));
  }
}
