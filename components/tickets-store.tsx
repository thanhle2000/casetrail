"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { loadTickets, setTicketClosed } from "@/app/(app)/ticket-actions";
import { notify } from "@/components/ui/toast";
import type { Ticket, TicketPage } from "@/lib/tickets";

type State = { state: "loading" } | TicketPage;
type Store = {
  state: State["state"];
  mailbox: string | null;
  tickets: Ticket[];
  more: boolean;
  /** Mã ticket đã đóng; `null` là chưa đọc được */
  closed: string[] | null;
  /** Mã ticket đang lưu đóng hoặc mở lại */
  saving: string | null;
  setClosed: (id: string, closed: boolean) => void;
  loadingMore: boolean;
  reload: () => void;
  loadMore: () => void;
  /** Quên mọi thứ đã đọc, dùng sau khi ngắt hộp thư hoặc xóa dữ liệu */
  clear: () => void;
};

const Ctx = createContext<Store | null>(null);
const fetchPage = (page?: string) => loadTickets(page).catch((): TicketPage => ({ state: "error" }));
const newestFirst = (list: Ticket[]) => [...new Map(list.map((t) => [t.id, t])).values()].sort((a, b) => b.opened.localeCompare(a.opened));

/** Danh sách ticket của phiên, giữ lại khi chuyển giữa các vụ. Đọc lại khi mở app. */
export function TicketsProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<State>({ state: "loading" });
  const [loadingMore, setLoadingMore] = useState(false);
  const [saving, setSaving] = useState<string | null>(null);
  const first = useCallback(() => { fetchPage().then((r) => setData(r.state === "ready" ? { ...r, tickets: newestFirst(r.tickets) } : r)); }, []);
  useEffect(first, [first]);

  const loadMore = async () => {
    if (data.state !== "ready" || !data.next || loadingMore) return;
    setLoadingMore(true);
    const r = await fetchPage(data.next);
    setLoadingMore(false);
    if (r.state !== "ready") return void notify.error("Couldn't load more tickets", "Gmail didn't answer. Try again in a moment.");
    setData({ ...r, tickets: newestFirst([...data.tickets, ...r.tickets]) });
  };

  const setClosed = async (id: string, closed: boolean) => {
    if (saving) return;
    setSaving(id);
    const ok = await setTicketClosed(id, closed).catch(() => false);
    setSaving(null);
    if (!ok) return void notify.error(closed ? "The ticket wasn't closed" : "The ticket wasn't reopened", "The change couldn't be saved. Try again in a moment.");
    setData((d) => d.state === "ready" ? { ...d, closed: closed ? [...(d.closed ?? []), id] : (d.closed ?? []).filter((x) => x !== id) } : d);
  };

  return (
    <Ctx.Provider value={{
      state: data.state,
      mailbox: data.state === "ready" ? data.mailbox : null,
      tickets: data.state === "ready" ? data.tickets : [],
      more: data.state === "ready" && !!data.next,
      closed: data.state === "ready" ? data.closed : [],
      saving,
      setClosed,
      loadingMore,
      reload: () => { setData({ state: "loading" }); first(); },
      loadMore,
      clear: () => setData({ state: "off" }),
    }}>{children}</Ctx.Provider>
  );
}

export function useTickets() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useTickets must be used inside TicketsProvider");
  return v;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** Giờ theo múi của người đang xem. Chỉ gọi với dữ liệu tải ở trình duyệt. */
export const shortDate = (iso: string) => { const d = new Date(iso); return `${d.getDate()} ${MONTHS[d.getMonth()]}`; };
export const clock = (iso: string) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" });
