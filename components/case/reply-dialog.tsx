"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { MenuList, MenuRow } from "@/components/ui/menu-list";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { notify } from "@/components/ui/toast";
import { Bold, BulletList, ChevronDown, Italic, LinkMark, Paperclip, Smile, SparkleIcon, X } from "@/components/icons";
import { addNote, prepareUploads } from "@/app/(app)/reply-actions";
import { EMAIL, MAX_BYTES, MAX_CC, MAX_FILES, MAX_TEXT, type Note, type ReplyResult, type Upload } from "@/lib/reply";
import type { Thread } from "@/lib/tickets";
import { MailList } from "./mail-list";
import { Warning } from "./warning";

const EMOJI = ["🙂", "😊", "👍", "🙏", "👋", "🎉", "✅", "❗", "⏳", "📎", "📅", "💡"];
type Kind = "reply" | "note";
const KINDS: Record<Kind, string> = { reply: "Public reply", note: "Internal note" };
const PROBLEM = {
  limit: "Today's emails are used up. Try again tomorrow.",
  mailbox: "Gmail isn't connected. Connect it in Sources, then send again.",
  permission: "Gmail hasn't allowed this app to send. Disconnect Gmail in Sources, connect it again and allow sending.",
  files: "The attachments couldn't be used. Remove them, add them again and retry.",
  invalid: "Check the message and the addresses, then try again.",
  error: "The email wasn't sent. Check the thread in Gmail before you try again.",
} as const;

/** Tải tệp thẳng lên kho. `null` là không tải được. */
async function upload(folder: "pending" | "notes", files: File[]): Promise<Upload[] | null> {
  if (!files.length) return [];
  const slots = await prepareUploads(folder, files.map((f) => f.size)).catch(() => null);
  if (!slots) return null;
  const done = await Promise.all(files.map((f, i) => fetch(slots[i].url, { method: "PUT", headers: { "content-type": f.type || "application/octet-stream" }, body: f }).then((r) => r.ok, () => false)));
  return done.every(Boolean) ? files.map((f, i) => ({ path: slots[i].path, name: f.name })) : null;
}

function Tool({ label, icon: Icon, onClick }: { label: string; icon: typeof Bold; onClick: () => void }) {
  return <Button type="button" variant="ghost" size="icon-sm" aria-label={label} title={label} onClick={onClick}><Icon className="size-4" /></Button>;
}

type Props = {
  id: string;
  open: boolean;
  onClose: () => void;
  thread: Extract<Thread, { state: "ready" }>;
  notes: Note[];
  /** Bản nháp AI đề xuất, nếu ticket đã điều tra */
  suggestion?: string;
  /** Điểm cần đọc lại trong bản nháp, khi đã có kết quả điều tra */
  check?: (text: string) => string[];
  closed: boolean;
  /** Đổi trạng thái đóng; trống khi chưa đọc được trạng thái */
  onClosed?: () => void;
  onSent: () => void;
  onNote: () => void;
};

/** Hộp trả lời thư của ticket. Chỉ người dùng bấm Send mới gửi. */
export function ReplyDialog({ id, open, onClose, thread, notes, suggestion, check, closed, onClosed, onSent, onNote }: Props) {
  const [kind, setKind] = useState<Kind>("reply");
  const [text, write] = useState("");
  /** Đã đưa bản nháp AI vào ô viết */
  const [drafted, setDrafted] = useState(false);
  const [cc, setCc] = useState<string | null>(null);
  const [files, setFiles] = useState<File[]>([]);
  const [link, setLink] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);
  const [menu, setMenu] = useState<"kind" | "emoji" | "link" | "send" | null>(null);
  const area = useRef<HTMLTextAreaElement>(null);
  const picker = useRef<HTMLInputElement>(null);
  const note = kind === "note";
  const customer = thread.mails[0];
  const empty = !text.trim() && !files.length;
  const toggle = (name: NonNullable<typeof menu>) => (on: boolean) => setMenu(on ? name : null);

  /** Sửa đoạn đang chọn rồi đặt con trỏ lại đúng chỗ. */
  const edit = (change: (picked: string) => string, wholeLines = false) => {
    const el = area.current;
    if (!el) return;
    let { selectionStart: from, selectionEnd: to } = el;
    if (wholeLines) {
      from = from ? text.lastIndexOf("\n", from - 1) + 1 : 0;
      const next = text.indexOf("\n", to);
      to = next < 0 ? text.length : next;
    }
    const added = change(text.slice(from, to));
    write(text.slice(0, from) + added + text.slice(to));
    requestAnimationFrame(() => { el.focus(); el.setSelectionRange(from + added.length, from + added.length); });
  };

  const suggest = () => {
    const before = text;
    write(suggestion ?? "");
    setDrafted(true);
    if (before.trim()) notify.undo({ title: "Replaced with the suggested reply", description: "You can bring your text back.", onUndo: () => write(before) });
  };

  const addFiles = (list: FileList | null) => {
    const next = [...files, ...Array.from(list ?? [])];
    if (next.length > MAX_FILES) return setErr(`You can attach up to ${MAX_FILES} files.`);
    if (next.reduce((n, x) => n + x.size, 0) > MAX_BYTES) return setErr("Attachments can't be larger than 20 MB in total.");
    setFiles(next); setErr("");
  };

  const addLink = (e: React.FormEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (!/^https?:\/\/\S+\.\S+$/.test(link.trim())) return void notify.error("That isn't a link", "Paste a full address that starts with https://");
    edit((picked) => (picked ? `${picked} (${link.trim()})` : link.trim()));
    setLink(""); setMenu(null);
  };

  const submit = async (close: boolean) => {
    if (empty || busy) return;
    setMenu(null);
    const copies = note ? [] : (cc ?? "").split(/[,;]/).map((x) => x.trim()).filter(Boolean);
    const bad = copies.find((x) => !EMAIL.test(x));
    if (bad) return setErr(`"${bad}" isn't an email address. Separate several with commas.`);
    if (copies.length > MAX_CC) return setErr(`You can copy up to ${MAX_CC} people.`);
    setBusy(true); setErr("");
    const uploaded = await upload(note ? "notes" : "pending", files);
    if (!uploaded) { setBusy(false); return setErr("The attachments couldn't be uploaded. Try again in a moment."); }
    if (note) {
      const ok = await addNote(id, text, uploaded).catch(() => false);
      setBusy(false);
      if (!ok) return setErr("The note wasn't saved. Try again in a moment.");
      onNote();
    } else {
      const result = await fetch("/api/reply", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id, text, cc: copies, files: uploaded }) })
        .then((r) => (r.ok ? (r.json() as Promise<ReplyResult>) : null))
        .catch(() => null);
      setBusy(false);
      if (!result?.ok) return setErr(PROBLEM[result?.reason ?? "error"]);
      onSent();
      if (close) onClosed?.();
    }
    write(""); setFiles([]); setCc(null);
    notify.success(note ? "Note added to the ticket" : close ? "Reply sent and ticket closed" : "Reply sent", note ? "Only your team sees notes." : `Sent to ${customer?.email}.`);
    if (close) onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="flex h-[min(760px,92dvh)] flex-col gap-0 overflow-hidden bg-white p-0 text-[14px] sm:max-w-[680px]">
        <div className="border-b border-[#e3eaf2] py-3 pr-12 pl-4">
          <DialogTitle className="truncate text-[15px] font-semibold text-[#0f1d3a]">{thread.subject}</DialogTitle>
          <DialogDescription className="truncate text-[13px] text-neutral-600">{customer?.name}, via Gmail</DialogDescription>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4"><MailList mails={thread.mails} notes={notes} /></div>

        <div className={`m-3 mt-0 rounded-lg border-2 ${note ? "border-[#e0b34a] bg-[#fdf8ea]" : "border-[#8cc8ff] bg-white"}`}>
          <div className="flex flex-wrap items-center gap-2 px-2 pt-2 text-[13px]">
            <Popover open={menu === "kind"} onOpenChange={toggle("kind")}>
              <PopoverTrigger render={<Button type="button" variant="ghost" size="sm" />}>{KINDS[kind]}<ChevronDown className="size-3.5" /></PopoverTrigger>
              <PopoverContent align="start" className="w-44 bg-white p-1.5">
                <MenuList>{(Object.keys(KINDS) as Kind[]).map((k) => <MenuRow key={k} value={k} onClick={() => { setKind(k); setMenu(null); setErr(""); }}>{KINDS[k]}</MenuRow>)}</MenuList>
              </PopoverContent>
            </Popover>
            {note ? <span className="text-neutral-700">Only your team sees this</span> : (
              <>
                <span className="text-neutral-600">To</span>
                <span title={customer?.email} className="max-w-full truncate rounded-full bg-[#edf0f4] px-2.5 py-0.5">{customer?.name}</span>
                {cc === null && <button type="button" onClick={() => setCc("")} className="ml-auto pr-1 font-medium text-[#0b68cb] underline underline-offset-4 outline-none focus-visible:ring-3">CC</button>}
              </>
            )}
          </div>
          {!note && cc !== null && (
            <div className="flex items-center gap-2 px-3 pt-1.5 text-[13px]">
              <label htmlFor="cc" className="text-neutral-600">CC</label>
              <input id="cc" autoFocus value={cc} onChange={(e) => { setCc(e.target.value); setErr(""); }} placeholder="name@company.com, another@company.com" className="min-w-0 flex-1 border-b border-[#d3deea] bg-transparent py-0.5 outline-none focus-visible:border-[#0091ff]" />
              <Button type="button" variant="ghost" size="icon-sm" aria-label="Remove CC" onClick={() => { setCc(null); setErr(""); }}><X className="size-3.5" /></Button>
            </div>
          )}

          <textarea ref={area} autoFocus maxLength={MAX_TEXT} disabled={busy} aria-label={note ? "Internal note" : `Your reply to ${customer?.name}`} placeholder={note ? "Add a note for your team" : "Write your reply"} value={text} onChange={(e) => write(e.target.value)} className="h-32 w-full resize-none bg-transparent px-3 py-2 leading-relaxed outline-none disabled:opacity-60" />

          {files.length > 0 && (
            <ul aria-label="Attachments" className="flex flex-wrap gap-1.5 px-3 pb-1">
              {files.map((x, i) => (
                <li key={`${x.name}-${i}`} className="flex max-w-full items-center gap-1 rounded-md bg-[#edf0f4] py-0.5 pr-1 pl-2 text-[12.5px]">
                  <span className="truncate">{x.name}</span>
                  <button type="button" disabled={busy} aria-label={`Remove ${x.name}`} onClick={() => { setFiles(files.filter((_, n) => n !== i)); setErr(""); }} className="rounded outline-none focus-visible:ring-3"><X className="size-3.5" /></button>
                </li>
              ))}
            </ul>
          )}
          {!note && drafted && !!text && !!check?.(text).length && <div className="px-3"><Warning title="Check this reply before sending" items={check(text)} /></div>}
          {err && <p role="alert" className="px-3 pb-1 text-[13px] text-[#b42318]">{err}</p>}

          <div className="flex flex-wrap items-center gap-0.5 px-2 pb-2">
            {!note && suggestion && <Button type="button" variant="ghost" size="sm" onClick={suggest} className="text-[#0b68cb]"><SparkleIcon className="size-4" />Use suggested reply</Button>}
            <Tool label="Bold" icon={Bold} onClick={() => edit((x) => `**${x || "bold text"}**`)} />
            <Tool label="Italic" icon={Italic} onClick={() => edit((x) => `*${x || "italic text"}*`)} />
            <Tool label="Bulleted list" icon={BulletList} onClick={() => edit((x) => x.split("\n").map((line) => `• ${line}`).join("\n"), true)} />
            <Popover open={menu === "emoji"} onOpenChange={toggle("emoji")}>
              <PopoverTrigger render={<Button type="button" variant="ghost" size="icon-sm" aria-label="Emoji" title="Emoji" />}><Smile className="size-4" /></PopoverTrigger>
              <PopoverContent align="start" side="top" className="grid w-auto grid-cols-6 gap-0.5 bg-white p-1.5">
                {EMOJI.map((e) => <button key={e} type="button" onClick={() => { setMenu(null); edit((x) => x + e); }} className="size-8 rounded-md text-[18px] outline-none hover:bg-[#e8f3ff] focus-visible:ring-3">{e}</button>)}
              </PopoverContent>
            </Popover>
            <Tool label="Attach files" icon={Paperclip} onClick={() => picker.current?.click()} />
            <input ref={picker} type="file" multiple hidden onChange={(e) => { addFiles(e.target.files); e.target.value = ""; }} />
            <Popover open={menu === "link"} onOpenChange={toggle("link")}>
              <PopoverTrigger render={<Button type="button" variant="ghost" size="icon-sm" aria-label="Insert link" title="Insert link" />}><LinkMark className="size-4" /></PopoverTrigger>
              <PopoverContent align="start" side="top" className="w-72 bg-white p-2">
                <form onSubmit={addLink} className="flex gap-1.5">
                  <input autoFocus aria-label="Link address" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://" className="h-8 min-w-0 flex-1 rounded-md border border-[#c3d2e2] px-2 text-[13px] outline-none focus-visible:ring-3" />
                  <Button type="submit" size="sm">Insert</Button>
                </form>
              </PopoverContent>
            </Popover>

            <div className="ml-auto flex">
              <Button type="button" disabled={empty || busy} onClick={() => submit(false)} className={note || closed || !onClosed ? "" : "rounded-r-none"}>{busy ? (note ? "Saving" : "Sending") : note ? "Add note" : "Send"}</Button>
              {!note && !closed && onClosed && (
                <Popover open={menu === "send"} onOpenChange={toggle("send")}>
                  <PopoverTrigger render={<Button type="button" size="icon" aria-label="More ways to send" disabled={empty || busy} className="rounded-l-none border-l-white/40" />}><ChevronDown className="size-4" /></PopoverTrigger>
                  <PopoverContent align="end" side="top" className="w-52 bg-white p-1.5">
                    <MenuList><MenuRow value="close" onClick={() => submit(true)}>Send and close ticket</MenuRow></MenuList>
                  </PopoverContent>
                </Popover>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
