"use client";

import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ChevronRight, Loader2 } from "@/components/icons";
import { Sparkles } from "@/components/animate-ui/icons/hugeicons/sparkles";
import { SendHorizontal } from "@/components/animate-ui/icons/hugeicons/send-horizontal";
import { SourceIcon } from "@/components/source-icon";
import { useTickets } from "@/components/tickets-store";
import { day } from "@/lib/sample/format";
import { SOURCES, type Rec } from "@/lib/sample/types";
import { EvidencePanel } from "./evidence-panel";

const PROMPTS = ["What went wrong?", "What did we promise?", "What is still unknown?"];

/** Khung trợ lý của một ticket. Chưa điều tra thì chỉ có nút điều tra; điều tra xong thì hỏi được. */
export function TicketChat({ id, investigated, onInvestigate, onCollapse }: { id: string; investigated: boolean; onInvestigate?: () => void; onCollapse?: () => void }) {
  const { chats, ask } = useTickets();
  const chat = chats[id];
  const [q, setQ] = useState("");
  const [shown, setShown] = useState<{ list: Rec[]; id: string } | null>(null);
  const end = useRef<HTMLDivElement>(null);
  const count = chat?.messages.length ?? 0;
  useEffect(() => { if (count) end.current?.scrollIntoView({ block: "nearest" }); }, [count]);
  const enabled = investigated || !!chat?.finding;
  const send = (e: React.FormEvent) => {
    e.preventDefault();
    if (!q.trim() || chat?.busy) return;
    ask(id, q);
    setQ("");
  };
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center gap-2 border-b border-[#e3eaf2] px-4 py-3">
        <Sparkles className="size-4 text-[#0077d6]" />
        <h2 className="flex-1 text-[14px] font-semibold text-[#0f1d3a]">Ask about this ticket</h2>
        {onCollapse && <Button type="button" variant="ghost" size="icon-sm" aria-label="Hide the assistant" title="Hide the assistant" onClick={onCollapse} className="-my-1 -mr-1.5 text-neutral-600"><ChevronRight /></Button>}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
        <p className="text-[13px] leading-relaxed text-neutral-700">{investigated ? "Ask about the findings for this ticket. This chat isn't saved." : "Investigate this ticket first, then ask me about what I found."}</p>
        {!investigated && onInvestigate && <Button className="mt-3" onClick={onInvestigate}>Investigate this ticket</Button>}
        <ol aria-live="polite" className="mt-3 flex flex-col gap-3">
          {chat?.messages.map((m, i) => m.from === "me" ? (
            <li key={i} className="max-w-[85%] self-end rounded-lg bg-[#0077d6] px-3 py-2 text-[13px] break-words whitespace-pre-wrap text-white">{m.text}</li>
          ) : (
            <li key={i} className="text-[13px] leading-relaxed">
              <p className="break-words whitespace-pre-wrap">{m.text}</p>
              {!!m.records?.length && (
                <ul className="mt-1.5 flex flex-wrap gap-1">
                  {m.records.map((r) => (
                    <li key={r.id}>
                      <button onClick={() => setShown({ list: m.records!, id: r.id })} aria-label={`Open: ${SOURCES[r.source].name}, ${day(r.at)}, ${r.author}`} className="inline-flex h-6 items-center gap-1.5 rounded-md border border-[#d3deea] bg-white px-1.5 text-[12px] font-medium text-[#0f1d3a] outline-none hover:border-[#0091ff] focus-visible:ring-3"><SourceIcon source={r.source} size={12} />{day(r.at)}</button>
                    </li>
                  ))}
                </ul>
              )}
              {m.needsQuote && !m.records?.length && <p className="mt-1 text-[12px] text-[#8a4b00]">No quote backs this answer. Check it before you rely on it.</p>}
            </li>
          ))}
          {chat?.busy && <li role="status" className="flex items-center gap-2 text-[13px] text-neutral-600"><Loader2 className="size-3.5 animate-spin motion-reduce:animate-none" />Working on it</li>}
        </ol>
        <div ref={end} />
      </div>
      {investigated && !chat?.finding && (
        <div className="flex flex-wrap gap-1.5 px-3 pb-2">
          {PROMPTS.map((p) => <Button key={p} variant="outline" size="sm" className="bg-white" disabled={chat?.busy} onClick={() => ask(id, p)}>{p}</Button>)}
        </div>
      )}
      <form onSubmit={send} className="flex items-center gap-2 border-t border-[#e3eaf2] p-3">
        <input value={q} onChange={(e) => setQ(e.target.value)} disabled={!enabled} maxLength={500} placeholder={chat?.finding ? "What should I look for?" : "Ask a question"} aria-label="Ask the assistant" className="h-9 min-w-0 flex-1 rounded-lg border border-[#d3deea] bg-white px-3 text-[13px] outline-none focus-visible:ring-3 disabled:opacity-60" />
        <Button type="submit" size="icon" className="size-9" aria-label="Send" disabled={!enabled || !q.trim() || chat?.busy}><SendHorizontal className="size-4" /></Button>
      </form>
      <Dialog open={!!shown} onOpenChange={(open) => !open && setShown(null)}>
        <DialogContent className="block h-[min(640px,85dvh)] overflow-hidden bg-white p-0 pt-9 text-[14px] sm:max-w-[480px]">
          <DialogTitle className="sr-only">Original record</DialogTitle>
          <DialogDescription className="sr-only">The record behind this answer</DialogDescription>
          {shown && <EvidencePanel rec={shown.list.find((r) => r.id === shown.id)} list={shown.list} usedIn={[]} onSelect={(next) => setShown({ ...shown, id: next })} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
