import type { Claim, Commitment, Rec, SourceId } from "@/lib/sample/types";

/** Kết luận của bước AI. Mọi mục có dẫn chứng đã được máy chủ kiểm câu trích với bản gốc; `records.at` là giờ ISO. */
export type Analysis = {
  headline: string;
  cause: Claim[];
  inference?: Claim;
  conflict?: { about: string; sides: [Claim, Claim]; reading: string };
  unknowns: { question: string; ask: string; why: string }[];
  incidents: { at: string; label: string }[];
  promises: Commitment[];
  reply: string;
  replyClaims: Claim[];
  leftOut: string[];
  records: Rec[];
};

/** Một bản ghi tìm được ở nguồn gốc. Chữ trong đó là dữ liệu không tin cậy, chỉ hiện dạng chữ thường. */
export type FoundRecord = {
  id: string;
  source: SourceId;
  /** Nơi chứa hoặc mã: #support-eng, SYNC-318 */
  ref: string;
  author: string;
  at: string;
  title: string;
  body: string;
  url: string;
  /** Vì sao được coi là liên quan */
  why: string;
};

export type SourceState = "searching" | "done" | "failed" | "off" | "expired";
export type SourceResult = { state: SourceState; checked: number; records: FoundRecord[] };

export type SearchEvent =
  | { type: "start"; customer: string | null; queries: Record<SourceId, string> }
  | { type: "source"; source: SourceId; result: SourceResult }
  | { type: "analysing" }
  | { type: "analysis"; analysis: Analysis }
  | { type: "analysis-error"; reason: "limit" | "unavailable" }
  | { type: "error"; reason: "limit" | "ticket" | "unavailable" }
  | { type: "done" };
