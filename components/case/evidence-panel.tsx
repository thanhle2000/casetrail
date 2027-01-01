"use client";

import { Button, buttonVariants } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Eye, EyeOff } from "@/components/icons";
import { SourceIcon } from "@/components/source-icon";
import { SOURCES, type Rec } from "@/lib/sample/types";
import { longDay, time } from "@/lib/sample/format";

/** Bản ghi gốc của dẫn chứng đang chọn, câu được trích tô nền. */
export function EvidencePanel({ rec, list, usedIn, onSelect, note }: { rec?: Rec; list: Rec[]; usedIn: string[]; onSelect: (id: string) => void; note?: string }) {
  if (!rec) return <p className="p-5 text-[13px] text-neutral-600">Choose a piece of evidence to read the original.</p>;
  const i = list.findIndex((r) => r.id === rec.id);
  const at = rec.body.indexOf(rec.quote);
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center gap-2 border-b border-[#e3eaf2] px-5 py-3">
        <h2 className="flex-1 text-[14px] font-semibold text-[#0f1d3a]">Original {SOURCES[rec.source].record}</h2>
        <span className="text-[12px] text-neutral-600 tabular-nums">{i + 1} of {list.length}</span>
        <Button variant="ghost" size="icon-sm" aria-label="Earlier evidence" disabled={i <= 0} onClick={() => onSelect(list[i - 1].id)}><ChevronLeft /></Button>
        <Button variant="ghost" size="icon-sm" aria-label="Later evidence" disabled={i >= list.length - 1} onClick={() => onSelect(list[i + 1].id)}><ChevronRight /></Button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4" aria-live="polite">
        <p className="flex items-center gap-2 font-medium text-[#0f1d3a]"><SourceIcon source={rec.source} size={16} /><span className="min-w-0 break-words">{rec.ref}</span></p>
        <p className="mt-3 font-semibold text-[#0f1d3a]">{rec.author}</p>
        {rec.role && <p className="text-[13px] text-neutral-600">{rec.role}</p>}
        <p className="text-[13px] text-neutral-600 tabular-nums">{longDay(rec.at)}, {time(rec.at)}</p>
        <div className="mt-4 text-[14px] leading-relaxed whitespace-pre-wrap">
          {rec.quote ? <>{rec.body.slice(0, at)}<mark className="rounded-[3px] bg-[#cfe7ff] box-decoration-clone px-0.5 text-[#0f1d3a]">{rec.quote}</mark>{rec.body.slice(at + rec.quote.length)}</> : rec.body}
        </div>
        {note && <p className="mt-3 text-[13px] text-neutral-600">{note}</p>}
        {rec.internal !== undefined && (
          <p className="mt-5 flex items-center gap-2 text-[13px] text-neutral-700">
            {rec.internal ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
            {rec.internal ? "Internal, the customer hasn't seen this" : "The customer has seen this"}
          </p>
        )}
        {usedIn.length > 0 && (
          <div className="mt-5 border-t border-[#e3eaf2] pt-4">
            <h3 className="text-[13px] font-semibold text-[#0f1d3a]">What it supports</h3>
            <ul className="mt-1.5 space-y-1.5 text-[13px] text-neutral-700">{usedIn.map((u) => <li key={u}>{u}</li>)}</ul>
          </div>
        )}
      </div>
      {rec.url && /^https:\/\//.test(rec.url) && (
        <div className="border-t border-[#e3eaf2] p-3">
          <a href={rec.url} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "outline", className: "w-full bg-white" })}>Open in {SOURCES[rec.source].name}</a>
        </div>
      )}
    </div>
  );
}
