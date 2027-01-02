"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import { loadInvestigated, loadInvestigation, loadTickets, refreshTickets, removeInvestigation, setTicketClosed } from "@/app/(app)/ticket-actions";
import { watchMailbox } from "@/components/mailbox-watch";
import { notify } from "@/components/ui/toast";
import type { Ticket, TicketPage } from "@/lib/tickets";
import type { Analysis, ChatReply, SearchEvent, SourceResult } from "@/lib/investigation";
import { SOURCE_IDS, type Rec, type SourceId } from "@/lib/sample/types";

type State = { state: "loading" } | TicketPage;
/** Một lượt tìm của một ticket. Chỉ nằm trong bộ nhớ trình duyệt, tải lại trang là mất. */
export type Run = { status: "running" | "done"; customer: string | null; queries: Record<SourceId, string> | null; sources: Record<SourceId, SourceResult>; analysing?: boolean; analysis?: Analysis; analysisError?: "limit" | "unavailable"; draft?: string | null; savedAt?: string; /** Đang xem bản đọc lại từ DB */ reopened?: boolean; /** Bản ghi đang được đánh dấu bỏ ra */ excluded?: string[]; /** Danh sách bỏ ra mà kết luận hiện tại đã dùng */ applied?: string[] };

/** Giờ ISO thành giờ địa phương dạng `YYYY-MM-DDTHH:mm` mà các thành phần dẫn chứng dùng. */
const local = (iso: string) => { const d = new Date(iso); return Number.isNaN(d.getTime()) ? iso : new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16); };
const localise = (a: Analysis): Analysis => ({ ...a, records: a.records.map((r) => ({ ...r, at: local(r.at) })), incidents: a.incidents.map((i) => ({ ...i, at: local(i.at) })) });

const REASONS = {
  limit: ["Today's searches are used up", "Try again tomorrow."],
  ticket: ["The email couldn't be read", "Check that Gmail is still connected, then try again."],
  unavailable: ["The search couldn't run", "Nothing was changed. Try again in a moment."],
} as const;

const blank = (): Run => ({ status: "running", customer: null, queries: null, sources: Object.fromEntries(SOURCE_IDS.map((s) => [s, { state: "searching", checked: 0, records: [] }])) as unknown as Run["sources"] });

export type Focus = { ticket: string; rec: string };
export type Message = { from: "me" | "ai"; text: string; records?: Rec[]; /** Câu trả lời từ kết luận, cần câu trích đi kèm */ needsQuote?: boolean };
/** Cuộc chat của một ticket, chỉ nằm trong bộ nhớ trình duyệt. `finding`: câu tiếp theo là lời nhờ tìm thêm. */
export type Chat = { messages: Message[]; finding?: boolean; busy?: boolean };

const CHAT_PROBLEM = {
  limit: "Today's questions are used up. Try again tomorrow.",
  none: "There are no findings to answer from yet. Investigate this ticket again, or use Ask AI to find it.",
  unavailable: "I couldn't answer just now. Try again in a moment.",
} as const;

type Store = {
  chats: Record<string, Chat>;
  ask: (id: string, question: string) => void;
  startFind: (id: string) => void;
  runs: Record<string, Run>;
  investigate: (id: string) => void;
  /** Đọc bản lưu của ticket, nếu có và chưa nằm trong bộ nhớ */
  open: (id: string) => Promise<void>;
  /** Bỏ một bản ghi khỏi bằng chứng, hoặc đưa lại; `null` là đưa lại hết */
  toggleExcluded: (id: string, record: string | null) => void;
  /** Dừng lượt đang chạy, hoặc xóa kết quả của một ticket (cả bản lưu) */
  forget: (id: string) => void;
  /** Bản nháp người dùng đã sửa; `null` là về bản AI đề xuất */
  setDraft: (id: string, draft: string | null) => void;
  state: State["state"];
  mailbox: string | null;
  tickets: Ticket[];
  more: boolean;
  /** Mã ticket đã có kết quả; `null` là chưa đọc được */
  investigated: string[] | null;
  /** Giờ lưu kết quả của từng ticket đã điều tra */
  investigatedAt: Record<string, string> | null;
  /** Dẫn chứng cần mở ngay, khi người dùng chọn nó từ ô tìm kiếm */
  focus: Focus | null;
  setFocus: (focus: Focus | null) => void;
  /** Mã ticket đã đóng; `null` là chưa đọc được */
  closed: string[] | null;
  /** Mã ticket đang lưu đóng hoặc mở lại */
  saving: string | null;
  setClosed: (id: string, closed: boolean) => void;
  loadingMore: boolean;
  /** Tăng mỗi khi hộp thư có thay đổi, để chuỗi đang mở đọc lại */
  version: number;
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
  const [runs, setRuns] = useState<Record<string, Run>>({});
  const [investigatedAt, setInvestigatedAt] = useState<Record<string, string> | null>(null);
  const investigated = investigatedAt && Object.keys(investigatedAt);
  const [focus, setFocus] = useState<Focus | null>(null);
  useEffect(() => { loadInvestigated().then(setInvestigatedAt, () => setInvestigatedAt(null)); }, []);
  const [chats, setChats] = useState<Record<string, Chat>>({});
  const say = (id: string, message: Message, change: Partial<Chat>) => setChats((all) => ({ ...all, [id]: { ...all[id], ...change, messages: [...(all[id]?.messages ?? []), message] } }));

  const ask = async (id: string, question: string) => {
    const text = question.trim().slice(0, 500);
    if (!text || chats[id]?.busy) return;
    const mode = chats[id]?.finding ? "find" : "ask";
    say(id, { from: "me", text }, { busy: true, finding: false });
    const reply = await fetch("/api/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id, question: text, mode, tz: new Date().getTimezoneOffset() }) })
      .then((r) => (r.ok ? (r.json() as Promise<ChatReply>) : null), () => null)
      .catch(() => null);
    if (!reply?.ok) return say(id, { from: "ai", text: CHAT_PROBLEM[reply?.reason ?? "unavailable"] }, { busy: false });
    say(id, { from: "ai", text: reply.text, records: reply.records.map((r) => ({ ...r, at: local(r.at) })), needsQuote: mode === "ask" }, { busy: false });
  };

  const startFind = (id: string) => {
    if (chats[id]?.finding || chats[id]?.busy) return;
    say(id, { from: "ai", text: "What were you expecting to find? Give me a name, a ticket number or a few words, and I'll look for them in the four sources." }, { finding: true });
  };

  const aborts = useRef(new Map<string, AbortController>());
  /** Kết quả trước đó của ticket đang điều tra lại, để trả về khi lượt mới hỏng hoặc bị dừng. */
  const kept = useRef(new Map<string, Run>());

  const restore = (id: string) => setRuns((all) => {
    const next = { ...all };
    const before = kept.current.get(id);
    if (before) next[id] = before; else delete next[id];
    return next;
  });

  const investigate = async (id: string) => {
    if (aborts.current.has(id)) return;
    const abort = new AbortController();
    aborts.current.set(id, abort);
    if (runs[id]?.status === "done") kept.current.set(id, runs[id]); else kept.current.delete(id);
    const exclude = runs[id]?.excluded ?? [];
    setRuns((all) => ({ ...all, [id]: { ...blank(), excluded: exclude, applied: exclude } }));
    const patch = (f: (r: Run) => Run) => setRuns((all) => (all[id] ? { ...all, [id]: f(all[id]) } : all));
    let ended = false;
    try {
      const res = await fetch("/api/search", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id, exclude, tz: new Date().getTimezoneOffset() }), signal: abort.signal });
      if (!res.ok || !res.body) throw new Error("search failed");
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      for (let rest = ""; ; ) {
        const { value, done } = await reader.read();
        if (done) break;
        const lines = (rest + value).split("\n");
        rest = lines.pop() ?? "";
        for (const line of lines.filter(Boolean)) {
          const e = JSON.parse(line) as SearchEvent;
          if (e.type === "start") patch((r) => ({ ...r, customer: e.customer, queries: e.queries }));
          else if (e.type === "source") patch((r) => ({ ...r, sources: { ...r.sources, [e.source]: e.result } }));
          else if (e.type === "analysing") patch((r) => ({ ...r, analysing: true }));
          else if (e.type === "analysis") patch((r) => ({ ...r, analysis: localise(e.analysis) }));
          else if (e.type === "analysis-error") patch((r) => ({ ...r, analysisError: e.reason }));
          else if (e.type === "saved") {
            if (e.at) {
              patch((r) => ({ ...r, savedAt: e.at! }));
              setInvestigatedAt((v) => v && { ...v, [id]: e.at! });
            }
            else notify.error("The result wasn't saved", "You can read it now, but it will be gone when you reload.");
          }
          else if (e.type === "done") { ended = true; patch((r) => ({ ...r, status: "done" })); }
          else { ended = true; restore(id); notify.error(REASONS[e.reason][0], REASONS[e.reason][1]); }
        }
      }
      if (!ended) throw new Error("search ended early");
    } catch {
      if (!abort.signal.aborted) { restore(id); notify.error(REASONS.unavailable[0], REASONS.unavailable[1]); }
    }
    if (aborts.current.get(id) === abort) aborts.current.delete(id);
  };

  const forget = async (id: string) => {
    const running = aborts.current.get(id);
    if (running) {
      running.abort();
      aborts.current.delete(id);
      return restore(id);
    }
    if (!(await removeInvestigation(id).catch(() => false))) return void notify.error("The investigation wasn't deleted", "Try again in a moment.");
    kept.current.delete(id);
    setChats(({ [id]: gone, ...rest }) => (void gone, rest));
    setInvestigatedAt((v) => v && Object.fromEntries(Object.entries(v).filter(([x]) => x !== id)));
    restore(id);
  };

  const open = useCallback(async (id: string) => {
    const saved = await loadInvestigation(id).catch(() => null);
    if (!saved) return;
    const { customer, queries, sources, analysis, excluded = [] } = saved.result;
    const filled = Object.fromEntries(SOURCE_IDS.map((s) => [s, {
      ...sources[s],
      records: analysis.records.filter((r) => r.source === s).map((r) => ({ id: r.id, source: s, ref: r.ref, author: r.author, at: r.at, title: r.event, body: r.quote, url: r.url ?? "", why: "Cited by the analysis. Only the quoted sentence is saved." })),
    }])) as Run["sources"];
    setRuns((all) => (all[id] ? all : { ...all, [id]: { status: "done", customer, queries, sources: filled, analysis: localise(analysis), savedAt: saved.at, reopened: true, excluded, applied: excluded } }));
  }, []);

  const setDraft = (id: string, draft: string | null) => setRuns((all) => (all[id] ? { ...all, [id]: { ...all[id], draft } } : all));

  const toggleExcluded = (id: string, record: string | null) => setRuns((all) => {
    const run = all[id];
    if (!run) return all;
    const now = run.excluded ?? [];
    const excluded = record === null ? [] : now.includes(record) ? now.filter((x) => x !== record) : [...now, record];
    return { ...all, [id]: { ...run, excluded } };
  });

  const [version, setVersion] = useState(0);
  // Đọc lại trang đầu và trộn vào danh sách đang có; đọc hỏng thì giữ nguyên.
  useEffect(() => watchMailbox(async () => {
    const page = await refreshTickets().catch(() => null);
    if (page?.state !== "ready") return;
    setData((d) => {
      if (d.state !== "ready" || d.mailbox !== page.mailbox) return { ...page, tickets: newestFirst(page.tickets) };
      // Còn trang sau thì giữ những ticket đã tải thêm; hết trang thì trang đầu là toàn bộ.
      const older = page.next ? d.tickets : [];
      return { ...page, next: d.next ?? page.next, tickets: newestFirst([...older, ...page.tickets]) };
    });
    setVersion((v) => v + 1);
  }), []);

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
      runs,
      investigated,
      investigatedAt,
      focus,
      setFocus,
      chats,
      ask,
      startFind,
      investigate,
      open,
      forget,
      setDraft,
      toggleExcluded,
      saving,
      setClosed,
      loadingMore,
      version,
      reload: () => { setData({ state: "loading" }); first(); },
      loadMore,
      clear: () => {
        aborts.current.forEach((a) => a.abort());
        aborts.current.clear();
        kept.current.clear();
        setRuns({});
        setChats({});
        setInvestigatedAt({});
        setData({ state: "off" });
      },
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
