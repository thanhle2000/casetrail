export type SourceId = "gmail" | "hubspot" | "slack" | "jira";

export const SOURCES: Record<SourceId, { name: string; record: string }> = {
  gmail: { name: "Gmail", record: "email" },
  hubspot: { name: "HubSpot", record: "ticket" },
  slack: { name: "Slack", record: "message" },
  jira: { name: "Jira", record: "issue" },
};
export const SOURCE_IDS = Object.keys(SOURCES) as SourceId[];
/** Hộp thư nhận email của khách: mỗi chuỗi email là một ticket. Các nguồn còn lại chỉ để tìm bằng chứng. */
export const PLATFORMS = ["gmail"] as const satisfies readonly SourceId[];
export type PlatformId = (typeof PLATFORMS)[number];
export const EVIDENCE = ["hubspot", "slack", "jira"] as const satisfies readonly SourceId[];

/** Một bản ghi gốc. `quote` phải nằm nguyên văn trong `body`. */
export type Rec = {
  id: string;
  source: SourceId;
  /** Mã hoặc nơi chứa: HS-4790, SYNC-318, #support-eng */
  ref: string;
  author: string;
  role: string;
  /** Giờ địa phương, YYYY-MM-DDTHH:mm */
  at: string;
  /** Bỏ trống khi không biết khách đã thấy hay chưa */
  internal?: boolean;
  /** Mở bản ghi ở nền tảng gốc */
  url?: string;
  /** Điều đã xảy ra, viết bằng lời thường */
  event: string;
  body: string;
  quote: string;
  key?: boolean;
};

export type Claim = { text: string; cites: string[] };
export type PromiseState = "kept" | "late" | "missed" | "no-record";

export type Commitment = {
  what: string;
  by: string;
  to: string;
  due: string;
  state: PromiseState;
  outcome: string;
  made: string;
  proof: string[];
  internal?: boolean;
};

export type Search = { source: SourceId; query: string; found: number; failed?: string };

export type Case = {
  id: string;
  /** Email của khách nằm ở hộp thư nào */
  platform: PlatformId;
  customer: string;
  contact: string;
  title: string;
  opened: string;
  status: "ready" | "new";
  /** Một dòng ở danh sách, sau khi điều tra */
  short: string;
  causeFound: boolean;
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
  searches: Search[];
  records: Rec[];
};
