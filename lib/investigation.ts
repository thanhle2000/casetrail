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
  /** Bản ghi có chữ giống câu lệnh nhắm vào AI; bản lưu cũ không có */
  flagged?: string[];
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
  /** Do chính khách hàng viết */
  theirs?: boolean;
};

export type SourceState = "searching" | "done" | "failed" | "off" | "expired";
/** `related` chỉ có ở bản đã lưu: số bản ghi liên quan lúc tìm, nhiều hơn số còn giữ. */
export type SourceResult = { state: SourceState; checked: number; records: FoundRecord[]; related?: number };

/** Bản lưu của một lượt điều tra: kết luận và câu trích, không có nội dung đầy đủ của bản ghi nào. */
/** Một câu dẫn chứng đã lưu, kèm ticket của nó. */
export type Evidence = { ticket: string; rec: string; source: SourceId; ref: string; author: string; at: string; quote: string };

export type Saved = {
  customer: string | null;
  queries: Record<SourceId, string>;
  sources: Record<SourceId, { state: SourceState; checked: number; related: number }>;
  analysis: Analysis;
  /** Bản ghi người dùng đã loại khỏi bằng chứng */
  excluded?: string[];
};

/** Mã bản ghi do máy chủ đặt; dùng để kiểm danh sách bỏ ra mà trình duyệt gửi lên. */
export const RECORD_ID = /^(gmail|hubspot|slack|jira):[\w.:-]{1,60}$/;

/** Độ lệch giờ trình duyệt gửi lên; ngoài khoảng hợp lệ thì coi là UTC. */
export const offset = (v: unknown) => (typeof v === "number" && Number.isInteger(v) && Math.abs(v) <= 840 ? v : 0);

export type ChatReply = { ok: true; text: string; records: Rec[] } | { ok: false; reason: "limit" | "none" | "unavailable" };

export type SearchEvent =
  | { type: "start"; customer: string | null; queries: Record<SourceId, string> }
  | { type: "source"; source: SourceId; result: SourceResult }
  | { type: "analysing" }
  | { type: "analysis"; analysis: Analysis }
  | { type: "analysis-error"; reason: "limit" | "unavailable" }
  | { type: "saved"; at: string | null }
  | { type: "error"; reason: "limit" | "ticket" | "unavailable" }
  | { type: "done" };
