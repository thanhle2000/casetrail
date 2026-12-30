import "server-only";
import type { Mail, Ticket, Thread, TicketPage, Unavailable } from "@/lib/tickets";
import { ReadError, accounts, read } from "./composio";
import { USER_ID } from "./session";
import { closedIds, closeTicket, reopenTicket } from "./db";

/* Đọc hộp thư của tài khoản chung. Không lưu lại gì; nội dung thư là dữ liệu không tin cậy, chỉ trả về dạng chữ thường. */
const API = "https://gmail.googleapis.com/gmail/v1/users/me";
const PAGE = 8;
const QUERY = "in:inbox -category:promotions -category:social -category:updates -category:forums -from:noreply -from:no-reply";
/** Hộp thư ở các tên miền công cộng không có "địa chỉ công ty", nên chỉ loại chính hộp thư đó. */
const PUBLIC = ["gmail.com", "googlemail.com", "outlook.com", "hotmail.com", "yahoo.com", "icloud.com"];
const MAX_BODY = 20_000;

type Part = { mimeType?: string; body?: { data?: string }; parts?: Part[]; headers?: { name: string; value: string }[] };
type Message = { snippet?: string; id: string; internalDate: string; payload?: Part };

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
  return { state: "ready" as const, get: <T,>(path: string) => read<T>(USER_ID, active.id, API + path) };
}

const failed = (where: string, e: unknown): Unavailable => {
  console.error(`gmail: ${where} failed:`, e instanceof Error ? e.message : "unknown");
  return { state: e instanceof ReadError && e.status === 401 ? "expired" : "error" };
};

export async function ticketPage(page?: string): Promise<TicketPage> {
  try {
    const box = await mailbox();
    if (box.state !== "ready") return box;
    const own = (await box.get<{ emailAddress: string }>("/profile")).emailAddress.toLowerCase();
    const domain = own.split("@")[1];
    const ours = (email: string) => email === own || (!PUBLIC.includes(domain) && email.endsWith(`@${domain}`));
    const q = new URLSearchParams({ q: QUERY, maxResults: String(PAGE), ...(page ? { pageToken: page } : {}) });
    const list = await box.get<{ threads?: { id: string }[]; nextPageToken?: string }>(`/threads?${q}`);
    const fields = ["From", "Subject", "List-Unsubscribe"].map((h) => `metadataHeaders=${h}`).join("&");
    const threads = await Promise.all((list.threads ?? []).map((t) => box.get<{ id: string; messages: Message[] }>(`/threads/${encodeURIComponent(t.id)}?format=metadata&${fields}`)));
    const tickets = threads.flatMap(({ id, messages }): Ticket[] => {
      const first = messages[0];
      if (!first) return [];
      const from = person(header(first, "from"));
      // Thư công ty tự gửi đi và bản tin không phải ticket.
      if (ours(from.email) || header(first, "list-unsubscribe") || /no-?reply/.test(from.email)) return [];
      return [{ id, contact: from.name, email: from.email, subject: subject(first), preview: unescape(first.snippet ?? "").slice(0, 300), opened: at(first) }];
    });
    const closed = await closedIds(own).catch((e) => {
      console.error("tickets: closed list failed:", e instanceof Error ? e.message : "unknown");
      return null;
    });
    return { state: "ready", mailbox: own, tickets, next: list.nextPageToken ?? null, closed };
  } catch (e) {
    return failed("list", e);
  }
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
  const find = (p: Part, type: string): string | undefined => (p.mimeType === type && p.body?.data ? p.body.data : p.parts?.map((c) => find(c, type)).find(Boolean));
  const decode = (d: string) => Buffer.from(d, "base64url").toString("utf8");
  const plain = find(part, "text/plain");
  if (plain) return decode(plain).trim().slice(0, MAX_BODY);
  const html = find(part, "text/html");
  if (!html) return "";
  return unescape(decode(html).replace(/<(style|script)[\s\S]*?<\/\1>/gi, "").replace(/<(br|\/p|\/div|\/li)[^>]*>/gi, "\n").replace(/<[^>]+>/g, ""))
    .replace(/\n{3,}/g, "\n\n").trim().slice(0, MAX_BODY);
}

export async function thread(id: string): Promise<Thread> {
  if (!/^[0-9a-f]{10,32}$/i.test(id)) return { state: "missing" };
  try {
    const box = await mailbox();
    if (box.state !== "ready") return box;
    const { messages } = await box.get<{ messages: Message[] }>(`/threads/${id}?format=full`);
    const mails: Mail[] = messages.slice(0, 50).map((m) => ({ id: m.id, ...person(header(m, "from")), to: header(m, "to").slice(0, 300), at: at(m), body: text(m.payload ?? {}) }));
    return { state: "ready", subject: messages[0] ? subject(messages[0]) : "(no subject)", mails };
  } catch (e) {
    if (e instanceof ReadError && e.status === 404) return { state: "missing" };
    return failed("thread", e);
  }
}
