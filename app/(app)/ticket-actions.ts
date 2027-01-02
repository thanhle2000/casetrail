"use server";

import { deleteInvestigation, investigatedTickets, savedEvidence, savedInvestigation } from "@/lib/server/db";
import { after } from "next/server";
import { markClosed, searchTickets, thread, ticketPage, watchInbox } from "@/lib/server/gmail";

const isTicketId = (id: string) => /^[0-9a-f]{10,32}$/i.test(id);

/* Chỉ đọc hộp thư của tài khoản chung; đầu vào được kiểm vì Server Action gọi được bằng POST trực tiếp. */
export async function loadTickets(page?: string) {
  if (!page) after(watchInbox);
  return ticketPage(typeof page === "string" ? page.slice(0, 200) : undefined);
}

export async function searchMail(term: string) {
  return searchTickets(String(term));
}

/** Đọc lại trang đầu khi có tin báo; không đăng ký theo dõi lại. */
export async function refreshTickets() {
  return ticketPage();
}

/** Khóa công khai để trình duyệt nghe tin báo; `null` là chưa cấu hình. */
export async function loadRealtime() {
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_PUBLISHABLE_KEY;
  return url && key ? { url, key } : null;
}

export async function setTicketClosed(id: string, closed: boolean) {
  return markClosed(String(id), closed === true);
}

export async function loadThread(id: string) {
  return thread(String(id));
}

/** Bản lưu của ticket, nếu đã điều tra. Không đọc được DB thì coi như chưa có. */
export async function loadInvestigation(id: string) {
  if (!isTicketId(String(id))) return null;
  return savedInvestigation(String(id)).catch(() => null);
}

/** `null` là không đọc được. */
export async function loadEvidence() {
  return savedEvidence().catch(() => null);
}

/** `null` là không đọc được. */
export async function loadInvestigated() {
  return investigatedTickets().catch(() => null);
}

export async function removeInvestigation(id: string) {
  if (!isTicketId(String(id))) return false;
  return deleteInvestigation(String(id)).then(() => true, () => false);
}
