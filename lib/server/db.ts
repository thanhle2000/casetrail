import "server-only";
import { USER_ID } from "./session";
import { removeFiles } from "./files";
import type { Evidence, Saved } from "@/lib/investigation";

/* Supabase qua REST bằng khóa bí mật, chỉ ở máy chủ. Mọi lệnh tự lọc theo tài khoản. */
async function rest(path: string, init: RequestInit = {}) {
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SECRET_KEY;
  if (!url || !key) throw new Error("database is not configured");
  const res = await fetch(`${url}/rest/v1/${path}`, {
    ...init,
    cache: "no-store",
    signal: AbortSignal.timeout(8000),
    headers: { apikey: key, "content-type": "application/json", ...init.headers },
  });
  if (!res.ok) throw new Error(`database answered ${res.status}`);
  return res;
}

const account = () => `account_id=eq.${encodeURIComponent(USER_ID)}`;

/** Mã chuỗi đã đóng, kèm lúc đóng để biết khách có viết thêm sau đó không. */
export async function closedTickets(mailbox: string): Promise<{ thread_id: string; closed_at: string }[]> {
  const res = await rest(`closed_tickets?select=thread_id,closed_at&${account()}&mailbox=eq.${encodeURIComponent(mailbox)}&expires_at=gt.${new Date().toISOString()}`);
  return res.json();
}

export async function closeTicket(mailbox: string, thread: string) {
  const now = Date.now();
  await rest("closed_tickets", {
    method: "POST",
    headers: { prefer: "resolution=merge-duplicates" },
    body: JSON.stringify({ account_id: USER_ID, mailbox, thread_id: thread, closed_at: new Date(now).toISOString(), expires_at: new Date(now + 7 * 86400000).toISOString() }),
  });
}

export async function reopenTicket(mailbox: string, thread: string) {
  await rest(`closed_tickets?${account()}&mailbox=eq.${encodeURIComponent(mailbox)}&thread_id=eq.${encodeURIComponent(thread)}`, { method: "DELETE" });
}

const investigation = (ticket: string) => `investigations?${account()}&ticket_id=eq.${encodeURIComponent(ticket)}`;

/** Ghi đè bản lưu cũ của ticket. Trả về thời điểm lưu. */
export async function saveInvestigation(ticket: string, result: Saved): Promise<string> {
  const at = new Date().toISOString();
  await rest("investigations?on_conflict=account_id,ticket_id", {
    method: "POST",
    headers: { prefer: "resolution=merge-duplicates" },
    body: JSON.stringify({ account_id: USER_ID, ticket_id: ticket, status: "done", result, created_at: at }),
  });
  return at;
}

export async function savedInvestigation(ticket: string): Promise<{ at: string; result: Saved } | null> {
  const res = await rest(`${investigation(ticket)}&status=eq.done&select=result,created_at`);
  const [row] = (await res.json()) as { result: Saved; created_at: string }[];
  return row ? { at: row.created_at, result: row.result } : null;
}

export async function deleteInvestigation(ticket: string) {
  await rest(investigation(ticket), { method: "DELETE" });
}

export async function saveFeedback(message: string) {
  await rest("feedback", { method: "POST", body: JSON.stringify({ message }) });
}

/** Câu được trích của mọi kết quả đã lưu, cho ô tìm kiếm. */
export async function savedEvidence(): Promise<Evidence[]> {
  const res = await rest(`investigations?${account()}&status=eq.done&select=ticket_id,result&order=created_at.desc`);
  return ((await res.json()) as { ticket_id: string; result: Saved }[]).flatMap(({ ticket_id, result }) =>
    result.analysis.records.filter((r) => r.body).map((r) => ({ ticket: ticket_id, rec: r.id, source: r.source, ref: r.ref, author: r.author, at: r.at, quote: r.body })));
}

/** Ticket nào đã có kết quả lưu, và lưu lúc nào. */
export async function investigatedTickets(): Promise<Record<string, string>> {
  const res = await rest(`investigations?${account()}&status=eq.done&select=ticket_id,created_at`);
  return Object.fromEntries(((await res.json()) as { ticket_id: string; created_at: string }[]).map((r) => [r.ticket_id, r.created_at]));
}

type NoteRow = { id: string; body: string; files: { path: string; name: string }[]; created_at: string };

export async function saveNote(ticket: string, body: string, files: NoteRow["files"]) {
  await rest("ticket_notes", { method: "POST", body: JSON.stringify({ account_id: USER_ID, ticket_id: ticket, body, files }) });
}

export async function savedNotes(ticket: string): Promise<NoteRow[]> {
  const res = await rest(`ticket_notes?${account()}&ticket_id=eq.${encodeURIComponent(ticket)}&select=id,body,files,created_at&order=created_at`);
  return (await res.json()) as NoteRow[];
}

/** Xóa mọi thứ app đã lưu cho tài khoản này. */
export async function deleteStored() {
  await rest(`closed_tickets?${account()}`, { method: "DELETE" });
  await rest(`investigations?${account()}`, { method: "DELETE" });
  const notes = (await (await rest(`ticket_notes?${account()}&select=files`)).json()) as Pick<NoteRow, "files">[];
  await removeFiles(notes.flatMap((n) => n.files.map((f) => f.path)));
  await rest(`ticket_notes?${account()}`, { method: "DELETE" });
}

export async function addUsage(scope: string, tokens: number, cost: number) {
  await rest("rpc/add_usage", { method: "POST", body: JSON.stringify({ p_scope: scope, p_tokens: tokens, p_cost: cost }) });
}

/** Trừ một lượt trong ngày; `false` là đã hết. Hàm trong DB kiểm và cộng trong một lệnh. */
export async function takeRun(scope: string, limit: number): Promise<boolean> {
  const res = await rest("rpc/take_run", { method: "POST", body: JSON.stringify({ p_scope: scope, p_limit: limit }) });
  return (await res.json()) === true;
}
