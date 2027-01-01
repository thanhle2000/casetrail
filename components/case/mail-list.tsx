import { Paperclip } from "@/components/icons";
import { clock, shortDate } from "@/components/tickets-store";
import type { Note } from "@/lib/reply";
import type { Mail } from "@/lib/tickets";

/** Chữ đậm `**...**` và nghiêng `*...*` từ ô soạn. Chỉ dựng phần tử React, không chèn HTML. */
function rich(text: string) {
  return text.split(/(\*\*[^*\n]+\*\*|(?<![\w*])\*[^*\n]+\*(?![\w*]))/).map((part, i) =>
    i % 2 === 0 ? part : part.startsWith("**") ? <strong key={i}>{part.slice(2, -2)}</strong> : <em key={i}>{part.slice(1, -1)}</em>);
}

const initials = (name: string) => name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();
const chip = "flex items-center gap-1 rounded-md bg-[#edf0f4] px-2 py-0.5 text-[12.5px] break-all";

/** Chuỗi thư của ticket, xen ghi chú nội bộ theo thời gian. */
export function MailList({ mails, notes }: { mails: Mail[]; notes: Note[] }) {
  const items = [
    ...mails.map((m) => ({ id: m.id, at: m.at, name: m.name, sub: m.email, meta: `To ${m.to}${m.cc ? `, Cc ${m.cc}` : ""}`, body: m.body || "This email has no text.", note: false, files: m.files.map((name) => ({ name, url: null as string | null })) })),
    ...notes.map((n) => ({ id: n.id, at: n.at, name: "Internal note", sub: "The customer doesn't see this", meta: "", body: n.body, note: true, files: n.files })),
  ].sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
  return (
    <ol aria-label="Emails in this ticket" className="flex flex-col gap-6 text-[14px]">
      {items.map((x) => (
        <li key={x.id} className="flex gap-3">
          <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-[#e8f3ff] text-[13px] font-semibold text-[#0b68cb]">{initials(x.name)}</span>
          <div className="min-w-0 flex-1">
            <p className="break-words"><span className="font-semibold text-[#0f1d3a]">{x.name}</span> <span className="text-[13px] text-neutral-600">{x.sub}</span></p>
            <p className="text-[13px] break-words text-neutral-600">{x.meta && `${x.meta}, `}{shortDate(x.at)} at {clock(x.at)}</p>
            {x.body && <div className={`mt-2 max-w-[65ch] rounded-lg px-4 py-3 leading-relaxed break-words whitespace-pre-wrap ${x.note ? "bg-[#fdf3d8]" : "bg-[#f4f7fa]"}`}>{x.note ? rich(x.body) : x.body}</div>}
            {x.files.length > 0 && (
              <ul aria-label="Attachments" className="mt-1.5 flex flex-wrap gap-1.5">
                {x.files.map((f, i) => <li key={`${f.name}-${i}`} className={chip}><Paperclip className="size-3.5 shrink-0" />{f.url ? <a href={f.url} className="underline underline-offset-2">{f.name}</a> : f.name}</li>)}
              </ul>
            )}
          </div>
        </li>
      ))}
    </ol>
  );
}
