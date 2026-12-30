import { longDay, time } from "@/lib/sample/format";
import type { Case } from "@/lib/sample/types";

const MAILBOX = { gmail: "support@tidewire.example.com" };

/** Chuỗi email của chính ticket, đọc như trong hộp thư. */
export function EmailThread({ c }: { c: Case }) {
  const mails = c.records.filter((r) => r.source === c.platform && r.ref === c.title);
  return (
    <ol aria-label="Emails in this ticket" className="flex flex-col gap-6 border-t border-[#e3eaf2] pt-5">
      {mails.map((m) => (
        <li key={m.id} className="flex gap-3">
          <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-[#e8f3ff] text-[13px] font-semibold text-[#0b68cb]">{m.author.split(" ").map((w) => w[0]).slice(0, 2).join("")}</span>
          <div className="min-w-0 flex-1">
            <p><span className="font-semibold text-[#0f1d3a]">{m.author}</span> <span className="text-[13px] text-neutral-600">{m.role}</span></p>
            <p className="text-[13px] break-words text-neutral-600">To {MAILBOX[c.platform]}, {longDay(m.at)} at {time(m.at)}</p>
            <div className="mt-2 max-w-[65ch] rounded-lg bg-[#f4f7fa] px-4 py-3 leading-relaxed break-words whitespace-pre-wrap">{m.body}</div>
          </div>
        </li>
      ))}
    </ol>
  );
}
