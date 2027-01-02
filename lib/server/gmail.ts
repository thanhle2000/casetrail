import "server-only";
import type { Mail, Ticket, Thread, TicketPage, Unavailable } from "@/lib/tickets";
import { randomUUID } from "node:crypto";
import { ReadError, accounts, command, post, read } from "./composio";
import { USER_ID } from "./session";
import { closedTickets, closeTicket, reopenTicket } from "./db";
import { EMAIL } from "@/lib/reply";
import { hold, removeFiles } from "./files";

/* Đọc hộp thư của tài khoản chung. Không lưu lại gì; nội dung thư là dữ liệu không tin cậy, chỉ trả về dạng chữ thường. */
const API = "https://gmail.googleapis.com/gmail/v1/users/me";
const PAGE = 8;
const QUERY = "in:inbox -category:promotions -category:social -category:updates -category:forums -from:noreply -from:no-reply";
/** Hộp thư ở các tên miền công cộng không có "địa chỉ công ty", nên chỉ loại chính hộp thư đó. */
const PUBLIC = ["gmail.com", "googlemail.com", "outlook.com", "hotmail.com", "yahoo.com", "icloud.com"];
const MAX_BODY = 20_000;

type Part = { filename?: string; mimeType?: string; body?: { data?: string }; parts?: Part[]; headers?: { name: string; value: string }[] };
type Message = { labelIds?: string[]; snippet?: string; id: string; internalDate: string; payload?: Part };

/** Đọc cả chuỗi thì Gmail trả luôn thư trong Thùng rác và thư nháp; app coi như không có. */
export const kept = <M extends { labelIds?: string[] }>(messages: M[] = []) => messages.filter((m) => !m.labelIds?.some((l) => l === "TRASH" || l === "DRAFT"));

const header = (m: Message, name: string) => m.payload?.headers?.find((h) => h.name.toLowerCase() === name)?.value ?? "";
const person = (v: string) => {
  const m = v.match(/^\s*"?(.*?)"?\s*<([^>]+)>/);
  const email = (m?.[2] ?? v).trim().toLowerCase();
  return { name: (m?.[1] || email).slice(0, 120), email: email.slice(0, 200) };
};
const subject = (m: Message) => header(m, "subject").slice(0, 300) || "(no subject)";
const at = (m: Message) => new Date(Number(m.internalDate)).toISOString();

async function mailbox() {
  const mine = (await accounts(USER_ID)).filter((a) => a.source === "gmail");
  const active = mine.find((a) => a.status === "ACTIVE");
  if (!active) return { state: mine.some((a) => a.status === "EXPIRED") ? ("expired" as const) : ("off" as const) };
  return { state: "ready" as const, id: active.id, get: <T,>(path: string) => read<T>(USER_ID, active.id, API + path) };
}

const failed = (where: string, e: unknown): Unavailable => {
  console.error(`gmail: ${where} failed:`, e instanceof Error ? e.message : "unknown");
  return { state: e instanceof ReadError && e.status === 401 ? "expired" : "error" };
};

/** Nhờ Gmail báo qua Pub/Sub khi hộp thư đổi. Hạn 7 ngày nên mỗi lần đọc danh sách lại đăng ký. */
export async function watchInbox() {
  const topic = process.env.GMAIL_PUSH_TOPIC;
  if (!topic) return;
  try {
    const box = await mailbox();
    if (box.state === "ready") await command(USER_ID, box.id, `${API}/watch`, { topicName: topic, labelIds: ["INBOX"], labelFilterBehavior: "include" });
  } catch (e) {
    console.error("gmail: watch failed:", e instanceof Error ? e.message : "unknown");
  }
}

type Box = Extract<Awaited<ReturnType<typeof mailbox>>, { state: "ready" }>;

/** Các chuỗi khớp câu tìm của Gmail mà đúng là ticket. */
async function tickets(box: Box, query: string, page?: string) {
  const own = (await box.get<{ emailAddress: string }>("/profile")).emailAddress.toLowerCase();
  const domain = own.split("@")[1];
  const ours = (email: string) => email === own || (!PUBLIC.includes(domain) && email.endsWith(`@${domain}`));
  const q = new URLSearchParams({ q: query, maxResults: String(PAGE), ...(page ? { pageToken: page } : {}) });
  const list = await box.get<{ threads?: { id: string }[]; nextPageToken?: string }>(`/threads?${q}`);
  const fields = ["From", "Subject", "List-Unsubscribe"].map((h) => `metadataHeaders=${h}`).join("&");
  const threads = await Promise.all((list.threads ?? []).map((t) => box.get<{ id: string; messages: Message[] }>(`/threads/${encodeURIComponent(t.id)}?format=metadata&${fields}`)));
  const found = threads.flatMap(({ id, messages }): Ticket[] => {
    const first = kept(messages)[0];
    if (!first) return [];
    const from = person(header(first, "from"));
    // Thư công ty tự gửi đi và bản tin không phải ticket.
    if (ours(from.email) || header(first, "list-unsubscribe") || /no-?reply/.test(from.email)) return [];
    const latest = kept(messages).findLast((m) => !ours(person(header(m, "from")).email)) ?? first;
    return [{ id, contact: from.name, email: from.email, subject: subject(first), preview: unescape(first.snippet ?? "").slice(0, 300), opened: at(first), latest: at(latest) }];
  });
  return { own, tickets: found, next: list.nextPageToken ?? null };
}

export async function ticketPage(page?: string): Promise<TicketPage> {
  try {
    const box = await mailbox();
    if (box.state !== "ready") return box;
    const { own, tickets: found, next } = await tickets(box, QUERY, page);
    const closed = await stillClosed(own, found).catch((e) => {
      console.error("tickets: closed list failed:", e instanceof Error ? e.message : "unknown");
      return null;
    });
    return { state: "ready", mailbox: own, tickets: found, next, closed };
  } catch (e) {
    return failed("list", e);
  }
}

/** Tìm trong cả nội dung thư bằng ô tìm của Gmail. `null` là không tìm được. Không ghi câu tìm vào log. */
export async function searchTickets(term: string): Promise<Ticket[] | null> {
  // Bỏ dấu ngoặc và nháy để câu gõ chỉ là chữ cần tìm, không thành toán tử của Gmail.
  const words = term.replace(/["(){}\\]/g, " ").trim().slice(0, 100);
  if (words.length < 2) return [];
  try {
    const box = await mailbox();
    return box.state === "ready" ? (await tickets(box, `${QUERY} "${words}"`)).tickets : null;
  } catch (e) {
    failed("search", e);
    return null;
  }
}

/** Khách viết thêm sau lúc đóng thì ticket tự mở lại. Chuỗi có thư mới luôn nằm ở trang đầu của Gmail. */
async function stillClosed(mailbox: string, tickets: Ticket[]) {
  const latest = new Map(tickets.map((t) => [t.id, Date.parse(t.latest)]));
  const rows = await closedTickets(mailbox);
  const again = new Set(rows.filter((r) => (latest.get(r.thread_id) ?? 0) > Date.parse(r.closed_at)).map((r) => r.thread_id));
  // Xóa dòng không được thì lần đọc sau thử lại; ticket vẫn hiện là đang mở.
  await Promise.all([...again].map((id) => reopenTicket(mailbox, id).catch(() => console.error("tickets: reopen failed"))));
  return rows.map((r) => r.thread_id).filter((id) => !again.has(id));
}

/** Đóng hoặc mở lại một ticket. Địa chỉ hộp thư lấy từ Gmail, không nhận từ trình duyệt. */
export async function markClosed(id: string, closed: boolean) {
  if (!/^[0-9a-f]{10,32}$/i.test(id)) return false;
  try {
    const box = await mailbox();
    if (box.state !== "ready") return false;
    const own = (await box.get<{ emailAddress: string }>("/profile")).emailAddress.toLowerCase();
    await (closed ? closeTicket : reopenTicket)(own, id);
    return true;
  } catch (e) {
    failed("close", e);
    return false;
  }
}

/** Đổi mã HTML trong đoạn trích của Gmail về chữ thường. `&amp;` đổi sau cùng. */
const unescape = (s: string) => s.replace(/&nbsp;/g, " ").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, "&");

/** Chữ của một thư: ưu tiên phần text/plain, không có thì bỏ thẻ khỏi HTML. */
function text(part: Part): string {
  const find = (p: Part, type: string): string | undefined => (p.mimeType === type && !p.filename && p.body?.data ? p.body.data : p.parts?.map((c) => find(c, type)).find(Boolean));
  const decode = (d: string) => Buffer.from(d, "base64url").toString("utf8");
  const plain = find(part, "text/plain");
  if (plain) return decode(plain).trim().slice(0, MAX_BODY);
  const html = find(part, "text/html");
  if (!html) return "";
  return unescape(decode(html).replace(/<(style|script)[\s\S]*?<\/\1>/gi, "").replace(/<(br|\/p|\/div|\/li)[^>]*>/gi, "\n").replace(/<[^>]+>/g, ""))
    .replace(/\n{3,}/g, "\n\n").trim().slice(0, MAX_BODY);
}

const names = (p: Part): string[] => [...(p.filename ? [p.filename.slice(0, 200)] : []), ...(p.parts?.flatMap(names) ?? [])];

/** Những gì cần để trả lời một ticket. `null` là hộp thư chưa nối hoặc không có chuỗi này. */
export async function replyTarget(id: string) {
  const box = await mailbox();
  if (box.state !== "ready") return null;
  const fields = ["From", "Subject", "Message-ID", "References"].map((h) => `metadataHeaders=${h}`).join("&");
  const messages = kept((await box.get<{ messages: Message[] }>(`/threads/${id}?format=metadata&${fields}`)).messages);
  const first = messages[0], last = messages.at(-1);
  if (!first || !last) return null;
  const to = person(header(first, "from")).email;
  if (!EMAIL.test(to)) return null;
  const clean = (v: string) => v.replace(/[\r\n]+/g, " ").trim();
  const messageId = clean(header(last, "message-id"));
  return {
    to,
    subject: subject(first),
    messageId,
    references: `${clean(header(last, "references"))} ${messageId}`.trim().split(/\s+/).slice(-10).join("\r\n "),
    /** Gửi một thư RFC 822 vào đúng chuỗi này. */
    send: async (message: string) => {
      const boundary = randomUUID();
      const body = [`--${boundary}`, "Content-Type: application/json; charset=UTF-8", "", JSON.stringify({ threadId: id }), `--${boundary}`, "Content-Type: message/rfc822", "", message, `--${boundary}--`].join("\r\n");
      const held = await hold(body);
      try {
        await post(USER_ID, box.id, "https://gmail.googleapis.com/upload/gmail/v1/users/me/messages/send?uploadType=multipart", held.url, `multipart/related; boundary=${boundary}`);
      } finally {
        await removeFiles([held.path]).catch(() => console.error("gmail: the held email wasn't removed"));
      }
    },
  };
}

export async function thread(id: string): Promise<Thread> {
  if (!/^[0-9a-f]{10,32}$/i.test(id)) return { state: "missing" };
  try {
    const box = await mailbox();
    if (box.state !== "ready") return box;
    const messages = kept((await box.get<{ messages: Message[] }>(`/threads/${id}?format=full`)).messages);
    if (!messages.length) return { state: "missing" };
    const mails: Mail[] = messages.slice(0, 50).map((m) => ({ id: m.id, ...person(header(m, "from")), to: header(m, "to").slice(0, 300), cc: header(m, "cc").slice(0, 1000), files: names(m.payload ?? {}).slice(0, 20), at: at(m), body: text(m.payload ?? {}) }));
    return { state: "ready", subject: subject(messages[0]), mails };
  } catch (e) {
    if (e instanceof ReadError && e.status === 404) return { state: "missing" };
    return failed("thread", e);
  }
}
