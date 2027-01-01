"use client";

import { useState } from "react";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { ChevronDown, ChevronLeft, ChevronRight } from "@/components/icons";
import { SourceIcon } from "@/components/source-icon";
import { SOURCES, SOURCE_IDS, type SourceId } from "@/lib/sample/types";
import { clock, shortDate, type Run } from "@/components/tickets-store";
import type { FoundRecord } from "@/lib/investigation";

const PROBLEM = { off: "Not connected. Connect it on the Sources page, then investigate again.", expired: "Access ran out. Sign in again on the Sources page.", failed: "No answer. The results may be missing records from here." } as const;

/** Tab "Sources searched": đã tìm ở đâu, được gì; bấm một dòng thì đọc bản gốc. */
export function SearchResults({ run, onRerun, onToggle, onFind }: { run: Run; onRerun: () => void; onToggle: (record: string | null) => void; onFind: () => void }) {
  const excluded = run.excluded ?? [];
  const changed = [...excluded].sort().join() !== [...(run.applied ?? [])].sort().join();
  const listed = new Set(SOURCE_IDS.flatMap((s) => run.sources[s].records.map((r) => r.id)));
  const hidden = excluded.filter((x) => !listed.has(x)).length;
  const [folded, setFolded] = useState<SourceId[]>([]);
  const [picked, setPicked] = useState<string | null>(null);
  const list = SOURCE_IDS.flatMap((s) => run.sources[s].records);
  const at = list.findIndex((r) => r.id === picked);
  return (
    <div>
      <p className="mb-5 rounded-lg bg-[#e8f3ff] px-4 py-3 text-[13px] text-[#0f1d3a]">These records name the customer or share the email&apos;s words, or were cited by the analysis, so some may not be about this problem. {run.reopened ? "Only the records the findings quote are listed here." : run.savedAt ? "The findings and quoted sentences are saved; the rest of each record isn’t." : "This result isn’t saved: reloading the page clears it."}</p>
      {changed && (
        <div className="mb-5 flex flex-wrap items-center gap-3 rounded-lg bg-[#e8f3ff] px-4 py-3">
          <p className="flex-1 basis-[200px] text-[#0f1d3a]">You changed the evidence. The findings are still based on the earlier set.</p>
          <Button onClick={onRerun}>Investigate again</Button>
        </div>
      )}
      {hidden > 0 && <p className="mb-5 text-[13px] text-neutral-600">{hidden} {hidden === 1 ? "record was" : "records were"} left out of these findings. <button onClick={() => onToggle(null)} className="font-medium text-[#0b68cb] underline underline-offset-4">Put everything back</button></p>}
      <div className="space-y-6">
        {SOURCE_IDS.map((source) => {
          const { state, checked, records, related = records.length } = run.sources[source];
          const open = !folded.includes(source);
          const heading = (
            <>
              <span className="self-center"><SourceIcon source={source} size={15} /></span>
              <h3 className="text-[14px] font-semibold text-[#0f1d3a]">{SOURCES[source].name}</h3>
              <span className="ml-auto text-[13px] text-neutral-600 tabular-nums">{state === "done" ? `${checked} checked, ${related} related` : "Not searched"}</span>
            </>
          );
          const chevron = "size-4 shrink-0 self-center text-neutral-500";
          return (
            <section key={source}>
              {records.length > 0 ? (
                <button type="button" aria-expanded={open} onClick={() => setFolded((v) => (open ? [...v, source] : v.filter((x) => x !== source)))} className="flex w-full flex-wrap items-baseline gap-x-2 rounded-md text-left outline-none focus-visible:ring-3">
                  {open ? <ChevronDown className={chevron} /> : <ChevronRight className={chevron} />}
                  {heading}
                </button>
              ) : (
                <div className="flex flex-wrap items-baseline gap-x-2"><span aria-hidden className="size-4 shrink-0" />{heading}</div>
              )}
              {run.queries && <p className="mt-0.5 pl-6 text-[13px] text-neutral-600">{run.queries[source]}</p>}
              {state !== "done" && state !== "searching" && <p className="mt-2 pl-6 text-[13px] text-[#8a4b00]">{PROBLEM[state]} {state === "failed" && <button onClick={onRerun} className="font-medium text-[#0b68cb] underline underline-offset-4">Try again</button>}</p>}
              {records.length > 0 && open && (
                <ul className="mt-2 divide-y divide-[#e3eaf2] border-y border-[#e3eaf2]">
                  {records.map((r) => (
                    <li key={r.id} className="flex items-center gap-2">
                      <button onClick={() => setPicked(r.id)} className="min-w-0 flex-1 px-2 py-2 text-left outline-none hover:bg-[#edf3fa] focus-visible:ring-3">
                        <span className={`block truncate ${excluded.includes(r.id) ? "text-neutral-500 line-through" : ""}`}>{r.title}</span>
                        <span className="block truncate text-[12.5px] text-neutral-600">{r.ref}, {shortDate(r.at)} · {r.why}</span>
                      </button>
                      {r.ref !== "This ticket" && <Button variant="ghost" size="sm" onClick={() => onToggle(r.id)} aria-label={`${excluded.includes(r.id) ? "Put back" : "Leave out"}: ${r.title}`}>{excluded.includes(r.id) ? "Put back" : "Leave out"}</Button>}
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
      <section className="mt-7">
        <h3 className="text-[14px] font-semibold text-[#0f1d3a]">Something missing?</h3>
        <p className="mt-0.5 text-[13px] text-neutral-600">Tell the assistant what you expected to see, and let it look for it.</p>
        <Button variant="outline" onClick={onFind} className="mt-2 bg-white">Ask AI to find it</Button>
      </section>
      <Dialog open={at >= 0} onOpenChange={(open) => !open && setPicked(null)}>
        <DialogContent className="block h-[min(640px,85dvh)] overflow-hidden bg-white p-0 pt-9 text-[14px] sm:max-w-[480px]">
          <DialogTitle className="sr-only">Original record</DialogTitle>
          <DialogDescription className="sr-only">The full text of this record</DialogDescription>
          {at >= 0 && <Original rec={list[at]} at={at} total={list.length} onStep={(d) => setPicked(list[at + d].id)} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}

function Original({ rec, at, total, onStep }: { rec: FoundRecord; at: number; total: number; onStep: (d: number) => void }) {
  return (
    <div className="flex h-full min-h-0 flex-col">
      <div className="flex items-center gap-2 border-b border-[#e3eaf2] px-5 py-3">
        <h2 className="flex-1 text-[14px] font-semibold text-[#0f1d3a]">Original {SOURCES[rec.source].record}</h2>
        <span className="text-[12px] text-neutral-600 tabular-nums">{at + 1} of {total}</span>
        <Button variant="ghost" size="icon-sm" aria-label="Previous record" disabled={at <= 0} onClick={() => onStep(-1)}><ChevronLeft /></Button>
        <Button variant="ghost" size="icon-sm" aria-label="Next record" disabled={at >= total - 1} onClick={() => onStep(1)}><ChevronRight /></Button>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-5 py-4" aria-live="polite">
        <p className="flex items-center gap-2 font-medium text-[#0f1d3a]"><SourceIcon source={rec.source} size={16} /><span className="min-w-0 break-words">{rec.ref}</span></p>
        <p className="mt-3 font-semibold break-words text-[#0f1d3a]">{rec.author}</p>
        <p className="text-[13px] text-neutral-600 tabular-nums">{shortDate(rec.at)}, {clock(rec.at)}</p>
        {rec.title !== rec.body && <p className="mt-3 font-medium break-words text-[#0f1d3a]">{rec.title}</p>}
        <div className="mt-3 leading-relaxed break-words whitespace-pre-wrap">{rec.body || "This record has no text."}</div>
        <p className="mt-5 text-[13px] text-neutral-700">{rec.why}</p>
      </div>
      {/^https:\/\//.test(rec.url) && (
        <div className="border-t border-[#e3eaf2] p-3">
          <a href={rec.url} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "outline", className: "w-full bg-white" })}>Open in {SOURCES[rec.source].name}</a>
        </div>
      )}
    </div>
  );
}
