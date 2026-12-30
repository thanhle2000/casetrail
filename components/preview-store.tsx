"use client";

import { createContext, useContext, useRef, useState } from "react";
import { CASES } from "@/lib/sample/cases";
import { SOURCE_IDS, type Case, type SourceId } from "@/lib/sample/types";

/*
 * Trạng thái của bản giao diện bấm thử: chỉ nằm trong bộ nhớ, tải lại trang là về như đầu.
 * Khi làm tính năng thật, thay phần này bằng dữ liệu từ máy chủ.
 */

/** Tình huống để xem thử các màn trống, đang tải và lỗi. */
export const SCENES = {
  normal: "Everything works",
  loading: "Tickets are loading",
  empty: "No open tickets",
  error: "Gmail does not answer",
  limit: "Daily limit reached",
  disconnected: "No mailbox connected",
} as const;
export type Scene = keyof typeof SCENES;

export type RunStatus = "new" | "running" | "ready";
export type SourceState = "sample" | "connected" | "expired" | "off";
/** `investigated`: đã có kết quả, nên dừng một lần chạy lại thì quay về kết quả cũ. */
export type CaseState = { status: RunStatus; investigated: boolean; excluded: string[]; pendingExcluded: string[]; draft: string | null; closed: boolean; chat: ChatMessage[] };
/** Một lượt trong khung chat; mỗi dòng có thể kèm dẫn chứng. */
export type ChatMessage = { from: "user" | "ai"; lines: { text: string; cites: string[] }[] };

/** Bộ lọc của cột ticket. Để ở đây vì mở một vụ sẽ dựng lại cột. */
export type Filters = { q: string; progress: "any" | "new" | "done"; state: "open" | "closed" };
const NO_FILTERS: Filters = { q: "", progress: "any", state: "open" };

type Store = {
  filters: Filters;
  /** Đổi bộ lọc thì danh sách quay về trang đầu */
  setFilters: (p: Partial<Filters>) => void;
  scene: Scene;
  setScene: (s: Scene) => void;
  cases: Record<string, CaseState>;
  patchCase: (id: string, p: Partial<CaseState>) => void;
  /** Xóa kết quả điều tra. Email vẫn còn trong hộp thư nên ticket vẫn nằm trong danh sách. */
  clearCase: (id: string) => void;
  tickets: Case[];
  /** Số ticket đã tải về danh sách */
  shown: number;
  loadingMore: boolean;
  loadMore: () => void;
  sources: Record<SourceId, SourceState>;
  setSource: (id: SourceId, s: SourceState) => void;
  reset: () => void;
};

/** Số ticket mỗi lần tải. */
export const PAGE = 8;
const WAIT_MS = 900;

const blank = (status: RunStatus): CaseState => ({ status, investigated: status === "ready", excluded: [], pendingExcluded: [], draft: null, closed: false, chat: [] });
const initialCases = (): Record<string, CaseState> => Object.fromEntries(CASES.map((c) => [c.id, blank(c.status)]));
const initialSources = () => Object.fromEntries(SOURCE_IDS.map((s) => [s, "sample"])) as Record<SourceId, SourceState>;

const Ctx = createContext<Store | null>(null);

/** Ticket có qua bộ lọc không. `st` là trạng thái hiện tại của vụ. */
export function matches(c: Case, f: Filters, st: CaseState) {
  return (f.progress === "any" || (f.progress === "new") === (st.status !== "ready"))
    && (f.state === "closed") === st.closed
    && `${c.customer} ${c.title} ${c.contact}`.toLowerCase().includes(f.q.trim().toLowerCase());
}

export function PreviewProvider({ children }: { children: React.ReactNode }) {
  const [scene, setSceneOnly] = useState<Scene>("normal");
  const [cases, setCases] = useState(initialCases);
  const [shown, setShown] = useState(PAGE);
  const [loadingMore, setLoadingMore] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const [sources, setSources] = useState(initialSources);
  const [filters, setAll] = useState(NO_FILTERS);
  // Tình huống "chưa nối hộp thư" tắt thật hộp thư, để bấm Connect ngay tại chỗ được.
  const setScene = (next: Scene) => {
    if (next === "disconnected") setSources((s) => ({ ...s, gmail: "off" }));
    else if (scene === "disconnected") setSources((s) => ({ ...s, gmail: "sample" }));
    setSceneOnly(next);
  };
  // Nền tảng đã tắt, hoặc đang không trả lời, thì ticket của nó không vào danh sách.
  const tickets = CASES.filter((c) => sources[c.platform] !== "off" && !(scene === "error" && c.platform === "gmail")).sort((a, b) => b.opened.localeCompare(a.opened));
  return (
    <Ctx.Provider value={{
      scene, setScene, cases, sources, shown, loadingMore, tickets, filters,
      setFilters: (p) => { setAll((f) => ({ ...f, ...p })); setShown(PAGE); },
      patchCase: (id, p) => setCases((s) => ({ ...s, [id]: { ...s[id], ...p } })),
      clearCase: (id) => setCases((s) => ({ ...s, [id]: { ...blank("new"), closed: s[id].closed } })),
      /** Giả lập thời gian chờ hộp thư. Mỗi lúc chỉ một yêu cầu. */
      loadMore: () => {
        if (loadingMore) return;
        setLoadingMore(true);
        timer.current = setTimeout(() => { setLoadingMore(false); setShown((n) => n + PAGE); }, WAIT_MS);
      },
      setSource: (id, v) => {
        setSources((s) => ({ ...s, [id]: v }));
        if (scene === "disconnected" && id === "gmail" && v !== "off") setSceneOnly("normal");
      },
      reset: () => { clearTimeout(timer.current); setLoadingMore(false); setShown(PAGE); setCases(initialCases()); setSources(initialSources()); setAll(NO_FILTERS); setSceneOnly("normal"); },
    }}>{children}</Ctx.Provider>
  );
}

export function usePreview() {
  const v = useContext(Ctx);
  if (!v) throw new Error("usePreview must be used inside PreviewProvider");
  return v;
}
