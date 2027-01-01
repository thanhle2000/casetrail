/* Giới hạn và kiểu dùng chung cho hộp trả lời, kiểm ở cả trình duyệt lẫn máy chủ. */
export const MAX_BYTES = 20 * 1024 * 1024;
export const MAX_FILES = 10;
export const MAX_TEXT = 20_000;
export const MAX_CC = 20;
export const EMAIL = /^[^\s@<>(),;:"\\]+@[^\s@<>(),;:"\\]+\.[^\s@<>(),;:"\\]+$/;

/** Tệp đã tải lên kho, chờ gửi hoặc gắn vào ghi chú. */
export type Upload = { path: string; name: string };
export type Note = { id: string; at: string; body: string; files: { name: string; url: string | null }[] };
export type ReplyResult = { ok: true } | { ok: false; reason: "limit" | "mailbox" | "permission" | "files" | "invalid" | "error" };
