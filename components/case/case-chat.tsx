"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Sparkles } from "@/components/animate-ui/icons/hugeicons/sparkles";
import { SendHorizontal } from "@/components/animate-ui/icons/hugeicons/send-horizontal";
import { usePreview, type ChatMessage } from "@/components/preview-store";
import { SOURCES, type Case } from "@/lib/sample/types";
import { Cites } from "./cite";

const PROMPTS = ["What went wrong?", "What did we promise?", "What is still unknown?"];

/** Câu mở đầu khi người dùng bấm "Ask AI to find it" ở tab Sources searched. */
export const FIND_OPENING: ChatMessage[] = [
  { from: "user", lines: [{ text: "Something is missing from the evidence.", cites: [] }] },
  { from: "ai", lines: [{ text: "What did you expect to see? Tell me who said it, roughly when, or another name the customer goes by.", cites: [] }] },
];

/** Câu trả lời của bản bấm thử: ghép từ dữ liệu của chính vụ, không gọi model. */
function answer(c: Case, q: string, finding: boolean): Omit<ChatMessage, "from"> {
  const s = q.toLowerCase();
  if (finding || /\b(find|search|look for)\b/.test(s)) {
    const places = c.searches.map((x) => SOURCES[x.source].name).join(", ");
    return { lines: [{ text: `This is a design preview, so I can't search yet. In the full app I'll look for it in ${places} and show you what I find before adding it to the evidence.`, cites: [] }] };
  }
  if (/promis|due|deadline/.test(s)) {
    return c.promises.length
      ? { lines: c.promises.map((p) => ({ text: `${p.what}. ${p.by} to ${p.to}, due ${p.due}. ${p.outcome}`, cites: [p.made, ...p.proof] })) }
      : { lines: [{ text: "I found no promise on this ticket.", cites: [] }] };
  }
  if (/unknown|missing|ask|next/.test(s)) {
    return c.unknowns.length
      ? { lines: c.unknowns.map((u) => ({ text: `${u.question} Ask ${u.ask}. ${u.why}`, cites: [] })) }
      : { lines: [{ text: "Nothing is left open in what I read.", cites: [] }] };
  }
  if (/wrong|why|cause|happen/.test(s)) return { lines: [{ text: c.headline, cites: [] }, ...c.cause] };
  return { lines: [{ text: "This is a design preview, so I can only answer about the cause, the promises and what is still unknown. The real assistant will search this ticket's records and cite what it finds.", cites: [] }] };
}

/** Khung chat với trợ lý AI cho một ticket. Chỉ đọc: không gửi thư, không sửa gì. */
export function CaseChat({ c, onInvestigate }: { c: Case; onInvestigate?: () => void }) {
  const { cases, patchCase } = usePreview();
  const { chat, status } = cases[c.id];
  const [draft, setDraft] = useState("");
  const end = useRef<HTMLDivElement>(null);
  const ready = status === "ready";
  useEffect(() => { if (chat.length) end.current?.scrollIntoView({ block: "nearest" }); }, [chat.length]);

  const ask = (q: string) => {
    if (!q.trim() || !ready) return;
    patchCase(c.id, { chat: [...chat, { from: "user", lines: [{ text: q.trim(), cites: [] }] }, { from: "ai", ...answer(c, q, chat.at(-1)?.lines[0].text === FIND_OPENING[1].lines[0].text) }] });
    setDraft("");
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center gap-2 border-b border-[#e3eaf2] px-4 py-3">
        <Sparkles className="size-4 text-[#0077d6]" />
        <h2 className="flex-1 text-[14px] font-semibold text-[#0f1d3a]">Ask about this ticket</h2>
        {chat.length > 0 && <button onClick={() => patchCase(c.id, { chat: [] })} className="mr-7 text-[12px] font-medium text-[#0b68cb] underline underline-offset-4 outline-none focus-visible:ring-3 xl:mr-0">Clear</button>}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4" role="log" aria-label="Conversation">
        {!chat.length && (
          <p className="text-[13px] leading-relaxed text-neutral-700">
            {ready ? "I answer from this ticket's records and show where each answer comes from. Sample answers in this preview." : status === "running" ? "I'm still reading the records. You can ask when the investigation is done." : "Investigate this ticket first, then ask me about what I found."}
          </p>
        )}
        {!ready && status === "new" && onInvestigate && <Button className="mt-3" onClick={onInvestigate}>Investigate this ticket</Button>}
        <ul className="flex flex-col gap-3">
          {chat.map((m, i) => m.from === "user" ? (
            <li key={i} className="max-w-[85%] self-end rounded-xl bg-[#e8f3ff] px-3 py-2 text-[13px] text-[#0f1d3a]"><span className="sr-only">You: </span>{m.lines[0].text}</li>
          ) : (
            <li key={i} className="space-y-2.5 text-[13px] leading-relaxed">
              <span className="sr-only">Assistant: </span>
              {m.lines.map((l) => <p key={l.text}>{l.text} <Cites ids={l.cites} /></p>)}
            </li>
          ))}
        </ul>
        <div ref={end} />
      </div>

      <div className="border-t border-[#e3eaf2] p-3">
        {ready && (
          <ul className="mb-2 flex flex-wrap gap-1.5">
            {PROMPTS.map((p) => <li key={p}><button onClick={() => ask(p)} className="h-7 rounded-md border border-[#d3deea] bg-white px-2 text-[12.5px] text-neutral-700 outline-none hover:border-[#0091ff] focus-visible:ring-3">{p}</button></li>)}
          </ul>
        )}
        <form onSubmit={(e) => { e.preventDefault(); ask(draft); }} className="flex items-center gap-2">
          <input value={draft} onChange={(e) => setDraft(e.target.value)} disabled={!ready} maxLength={500} placeholder="Ask a question" aria-label="Ask the assistant" className="h-9 min-w-0 flex-1 rounded-lg border border-[#d3deea] bg-white px-3 text-[13px] outline-none focus-visible:ring-3 disabled:opacity-60" />
          <Button type="submit" size="icon" aria-label="Send" disabled={!ready || !draft.trim()}><SendHorizontal className="size-4" /></Button>
        </form>
      </div>
    </div>
  );
}
