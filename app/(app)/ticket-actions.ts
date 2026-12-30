"use server";

import { markClosed, thread, ticketPage } from "@/lib/server/gmail";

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
