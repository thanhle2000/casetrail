"use server";

import { MAX_BYTES, MAX_FILES, MAX_TEXT, type Note, type Upload } from "@/lib/reply";
import { saveNote, savedNotes, takeRun } from "@/lib/server/db";
import { downloadUrl, isPath, uploadUrls } from "@/lib/server/files";

/** Trần số lần xin tải tệp lên của cả app mỗi ngày. */
const UPLOADS = 40;
const isTicketId = (id: string) => /^[0-9a-f]{10,32}$/i.test(id);

/** `null` là không cấp được (hết lượt, quá cỡ hoặc kho lỗi). */
export async function prepareUploads(folder: "pending" | "notes", sizes: number[]) {
  if ((folder !== "pending" && folder !== "notes") || !Array.isArray(sizes) || !sizes.length || sizes.length > MAX_FILES) return null;
  if (!sizes.every((n) => Number.isInteger(n) && n >= 0) || sizes.reduce((a, b) => a + b, 0) > MAX_BYTES) return null;
  try {
    return (await takeRun("upload", UPLOADS)) ? await uploadUrls(folder, sizes.length) : null;
  } catch (e) {
    console.error("upload failed:", e instanceof Error ? e.message : "unknown");
    return null;
  }
}

export async function addNote(ticket: string, body: string, files: Upload[]) {
  const text = String(body).trim().slice(0, MAX_TEXT);
  const kept = (Array.isArray(files) ? files : []).slice(0, MAX_FILES).filter((f) => isPath(f?.path, "notes")).map((f) => ({ path: f.path, name: String(f.name).slice(0, 200) }));
  if (!isTicketId(String(ticket)) || (!text && !kept.length)) return false;
  return saveNote(String(ticket), text, kept).then(() => true, () => false);
}

/** `null` là không đọc được. */
export async function loadNotes(ticket: string): Promise<Note[] | null> {
  if (!isTicketId(String(ticket))) return null;
  try {
    const rows = await savedNotes(String(ticket));
    return await Promise.all(rows.map(async (r) => ({ id: r.id, at: r.created_at, body: r.body, files: await Promise.all(r.files.map(async (f) => ({ name: f.name, url: await downloadUrl(f.path, f.name) }))) })));
  } catch {
    return null;
  }
}
