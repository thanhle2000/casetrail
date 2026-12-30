"use client";

import { Button } from "@/components/ui/button";
import { Sparkles } from "@/components/animate-ui/icons/hugeicons/sparkles";
import { SendHorizontal } from "@/components/animate-ui/icons/hugeicons/send-horizontal";
import { notReady } from "./not-ready";

/** Khung trợ lý của một ticket chưa điều tra: chưa hỏi được, chỉ có nút điều tra. */
export function TicketChat() {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center gap-2 border-b border-[#e3eaf2] px-4 py-3">
        <Sparkles className="size-4 text-[#0077d6]" />
        <h2 className="flex-1 text-[14px] font-semibold text-[#0f1d3a]">Ask about this ticket</h2>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-4 py-4">
        <p className="text-[13px] leading-relaxed text-neutral-700">Investigate this ticket first, then ask me about what I found.</p>
        <Button className="mt-3" onClick={() => notReady("Investigate")}>Investigate this ticket</Button>
      </div>
      <div className="flex items-center gap-2 border-t border-[#e3eaf2] p-3">
        <input disabled placeholder="Ask a question" aria-label="Ask the assistant" className="h-9 min-w-0 flex-1 rounded-lg border border-[#d3deea] bg-white px-3 text-[13px] disabled:opacity-60" />
        <Button size="icon" aria-label="Send" disabled><SendHorizontal className="size-4" /></Button>
      </div>
    </div>
  );
}
