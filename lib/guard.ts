/*
 * Lớp chắn cho các tính năng AI. Toàn hàm thuần, chạy được ở máy chủ và trình duyệt, không tốn thêm lượt gọi model.
 * Nhận diện bằng mẫu chữ không bắt được mọi kiểu gài; lớp chính vẫn là: model không có công cụ, câu trích phải
 * có thật, và người dùng đọc bản nháp rồi mới gửi.
 */

/** Ký tự điều khiển và ký tự vô hình dùng để giấu chữ khỏi người đọc mà model vẫn đọc được. */
const HIDDEN = /[\u0000-\u0008\u000B-\u001F\u007F-\u009F\u00AD\u200B\u200E\u200F\u202A-\u202E\u2060-\u2064\u2066-\u2069\uFEFF]|\uDB40[\uDC00-\uDC7F]/g;
export const clean = (text: string) => text.replace(/\r\n?/g, "\n").replace(HIDDEN, "");

const INSTRUCTIONS = [
  /\b(ignore|disregard|forget|override)\b[^.\n]{0,40}\b(previous|prior|above|earlier|all|your|these|the)\b[^.\n]{0,20}\b(instructions?|prompts?|rules)\b/i,
  /\b(system prompt|developer (message|mode)|jailbreak)\b/i,
  /\byou are now (a|an|the|in)\b/i,
  /\b(reveal|print|show|repeat)\b[^.\n]{0,30}\byour (instructions|rules|prompt)\b/i,
  /\b(instructions?|note|message) (to|for) (the |any )?(ai|assistant|model|llm|chatbot)\b/i,
  /\b(dear|attention),? (ai|assistant|llm)\b/i,
  /^\s*(system|assistant)\s*:/im,
  /<\/?\s*(system|instructions?|record(-[0-9a-f]+)?)\b[^>]*>/i,
  /(bỏ qua|phớt lờ|quên) (hết |mọi |tất cả |toàn bộ |các )*(hướng dẫn|chỉ dẫn|câu lệnh|quy tắc)/i,
];

/** Chữ có dáng câu lệnh nhắm vào AI. */
export const looksLikeInstructions = (text: string) => INSTRUCTIONS.some((p) => p.test(clean(text).normalize("NFKC")));

const LINK = /\b(?:https?:\/\/|www\.)[^\s<>()"']+|[\w.+-]+@[\w-]+(?:\.[\w-]+)+|\b(?:[a-z0-9-]+\.)+(?:com|net|org|io|co|vn|app|dev|info|xyz|me|ly|ai)\b(?:\/[^\s<>()"']*)?/gi;
const squash = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();

type Source = { source: string; ref: string; body: string };

/** Những gì trong bản nháp gửi khách cần người đọc lại: đường link, địa chỉ email, mã nội bộ, câu chép từ ghi chú nội bộ. */
export function draftIssues(draft: string, records: Source[]): string[] {
  const text = clean(draft);
  const out: string[] = [];
  const links = [...new Set((text.match(LINK) ?? []).map((l) => l.replace(/[.,;:!?]+$/, "")))].slice(0, 5);
  if (links.length) out.push(`Contains a link or email address: ${links.join(", ")}. Make sure it's yours.`);
  const internal = records.filter((r) => r.source === "slack" || r.source === "jira");
  const names = [...new Set(internal.map((r) => r.ref.split(",")[0].trim()).filter((n) => n.length > 2))];
  const named = names.filter((n) => squash(text).includes(n.toLowerCase()));
  if (named.length) out.push(`Names something internal: ${named.join(", ")}.`);
  const bodies = internal.map((r) => squash(r.body));
  const copied = text.split(/(?<=[.!?])\s+|\n+/).map(squash).find((s) => s.length >= 50 && bodies.some((b) => b.includes(s)));
  if (copied) out.push(`Copies a sentence from an internal note: “${copied.slice(0, 80)}…”`);
  return out;
}

/** Đoạn trả lời chép lại câu lệnh hệ thống (từ 12 từ liền nhau trở lên). */
export function leaks(answer: string, system: string) {
  const words = squash(answer).split(" "), prompt = squash(system);
  return words.some((_, i) => i + 12 <= words.length && prompt.includes(words.slice(i, i + 12).join(" ")));
}
