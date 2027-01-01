"use server";

import { deleteInvestigation, investigatedIds, savedInvestigation } from "@/lib/server/db";
import { markClosed, thread, ticketPage } from "@/lib/server/gmail";

const isTicketId = (id: string) => /^[0-9a-f]{10,32}$/i.test(id);

/* Chỉ đọc hộp thư của tài khoản chung; đầu vào được kiểm vì Server Action gọi được bằng POST trực tiếp. */
export async function loadTickets(page?: string) {
  return ticketPage(typeof page === "string" ? page.slice(0, 200) : undefined);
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
export async function loadInvestigated() {
  return investigatedIds().catch(() => null);
}

export async function removeInvestigation(id: string) {
  if (!isTicketId(String(id))) return false;
  return deleteInvestigation(String(id)).then(() => true, () => false);
}
