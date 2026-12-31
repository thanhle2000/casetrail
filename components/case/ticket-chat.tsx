"use client";

import { Button } from "@/components/ui/button";
import { Sparkles } from "@/components/animate-ui/icons/hugeicons/sparkles";
import { SendHorizontal } from "@/components/animate-ui/icons/hugeicons/send-horizontal";
import { notReady } from "./not-ready";

const PROMPTS = ["What went wrong?", "What did we promise?", "What is still unknown?"];

/** Khung trợ lý của một ticket. Chưa điều tra thì chỉ có nút điều tra; điều tra xong thì hiện câu gợi ý, phần trả lời chưa làm. */
export function TicketChat({ investigated, onInvestigate }: { investigated: boolean; onInvestigate?: () => void }) {
  const ask = () => notReady("Asking the assistant");
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center gap-2 border-b border-[#e3eaf2] px-4 py-3">
        <Sparkles className="size-4 text-[#0077d6]" />
        <h2 className="flex-1 text-[14px] font-semibold text-[#0f1d3a]">Ask about this ticket</h2>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
        <p className="text-[13px] leading-relaxed text-neutral-700">{investigated ? "Ask about the records found for this ticket." : "Investigate this ticket first, then ask me about what I found."}</p>
        {!investigated && onInvestigate && <Button className="mt-3" onClick={onInvestigate}>Investigate this ticket</Button>}
      </div>
      {investigated && (
        <div className="flex flex-wrap gap-1.5 px-3 pb-2">
          {PROMPTS.map((p) => <Button key={p} variant="outline" size="sm" className="bg-white" onClick={ask}>{p}</Button>)}
        </div>
      )}
      <form onSubmit={(e) => { e.preventDefault(); ask(); }} className="flex items-center gap-2 border-t border-[#e3eaf2] p-3">
        <input disabled={!investigated} maxLength={500} placeholder="Ask a question" aria-label="Ask the assistant" className="h-9 min-w-0 flex-1 rounded-lg border border-[#d3deea] bg-white px-3 text-[13px] outline-none focus-visible:ring-3 disabled:opacity-60" />
        <Button type="submit" size="icon" aria-label="Send" disabled={!investigated}><SendHorizontal className="size-4" /></Button>
      </form>
    </div>
  );
}
