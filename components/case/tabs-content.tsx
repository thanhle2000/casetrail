"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Toggle } from "@/components/ui/toggle";
import { notify } from "@/components/ui/toast";
import { Check, ChevronDown, ChevronRight, Copy } from "@/components/icons";
import { SourceIcon } from "@/components/source-icon";
import { usePreview } from "@/components/preview-store";
import { SOURCES, SOURCE_IDS, type Case, type Claim, type PromiseState, type Rec, type SourceId } from "@/lib/sample/types";
import { longDay, time } from "@/lib/sample/format";
import { Cites, useEvidence } from "./cite";
import { CaseStrip } from "./case-strip";

const H = ({ children }: { children: React.ReactNode }) => <h2 className="text-[15px] font-semibold text-[#0f1d3a]">{children}</h2>;

export function Findings({ c, records, failed }: { c: Case; records: Rec[]; failed: SourceId[] }) {
  const { records: map } = useEvidence();
  const backed = (x: Claim) => x.cites.some((id) => map.has(id));
  const cause = c.cause.filter(backed);
  const lost = c.cause.length - cause.length;
  return (
    <div className="space-y-7">
      <section>
        <p className="max-w-[60ch] text-[20px] leading-snug font-semibold text-[#0f1d3a]">{!lost ? c.headline : cause.length ? "The evidence you kept only supports part of the earlier conclusion." : "The evidence you kept doesn't support a conclusion."}</p>
        <ol className="mt-4 space-y-3">
          {cause.map((x) => <li key={x.text} className="max-w-[68ch] leading-relaxed">{x.text} <Cites ids={x.cites} /></li>)}
        </ol>
        {lost > 0 && <p className="mt-3 text-[13px] text-[#8a4b00]">{lost === 1 ? "One finding was" : `${lost} findings were`} removed, because you left out the evidence behind {lost === 1 ? "it" : "them"}.</p>}
      </section>

      <CaseStrip c={c} records={records} failed={failed} />

      {c.conflict && c.conflict.sides.every(backed) && (
        <section>
          <H>The sources disagree: {c.conflict.about.toLowerCase()}</H>
          <div className="mt-2 grid gap-px overflow-hidden rounded-lg border border-[#dbe4ee] bg-[#dbe4ee] sm:grid-cols-2">
            {c.conflict.sides.map((s) => <div key={s.text} className="flex flex-col items-start gap-2 bg-white p-3.5"><p>{s.text}</p><Cites ids={s.cites} /></div>)}
          </div>
          <p className="mt-2 text-neutral-700">{c.conflict.reading}</p>
        </section>
      )}

      <div className="grid gap-7 sm:grid-cols-2">
        {c.inference && backed(c.inference) && (
          <section>
            <H>Likely, not proven</H>
            <p className="mt-2 leading-relaxed">{c.inference.text}</p>
            <div className="mt-2 flex items-center gap-2 text-[13px] text-neutral-600">Based on <Cites ids={c.inference.cites} /></div>
          </section>
        )}
        <section>
          <H>Still unknown</H>
          <ul className="mt-2 space-y-3">
            {c.unknowns.map((u) => <li key={u.question}><p>{u.question}</p><p className="mt-0.5 text-[13px] text-neutral-600">Ask {u.ask}. {u.why}</p></li>)}
          </ul>
        </section>
      </div>
    </div>
  );
}

export function Timeline({ records }: { records: Rec[] }) {
  const { selected, select } = useEvidence();
  const present = SOURCE_IDS.filter((s) => records.some((r) => r.source === s));
  const [off, setOff] = useState<SourceId[]>([]);
  const [keyOnly, setKeyOnly] = useState(false);
  const shown = records.filter((r) => !off.includes(r.source) && (!keyOnly || r.key));
  const chip = "h-8 gap-1.5 rounded-lg border border-[#d3deea] bg-white px-2.5 text-[13px] text-neutral-600 data-pressed:border-[#8fa6bf] data-pressed:bg-[#edf3fa] data-pressed:text-[#0f1d3a]";
  return (
    <div>
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter the timeline">
        {present.map((s) => <Toggle key={s} pressed={!off.includes(s)} onPressedChange={(on) => setOff((v) => (on ? v.filter((x) => x !== s) : [...v, s]))} className={chip}><SourceIcon source={s} size={13} />{SOURCES[s].name}</Toggle>)}
        <Toggle pressed={keyOnly} onPressedChange={setKeyOnly} className={`${chip} sm:ml-auto`}>Turning points only</Toggle>
      </div>
      {!shown.length && <p className="mt-4 rounded-lg border border-dashed border-[#c3d2e2] px-3 py-3 text-[13px] text-neutral-600">No records match these filters.</p>}
      <ol className="mt-4">
        {shown.map((r, i) => {
          const newDay = !i || shown[i - 1].at.slice(0, 10) !== r.at.slice(0, 10);
          return (
            <li key={r.id} className="sm:grid sm:grid-cols-[92px_1fr] sm:gap-3">
              <p className={`text-[13px] font-medium text-[#0f1d3a] tabular-nums sm:pt-2.5 ${newDay ? "pt-3" : "sr-only sm:not-sr-only"}`}>{newDay ? longDay(r.at) : <span className="sr-only">{longDay(r.at)}</span>}</p>
              <button onClick={() => select(r.id)} aria-pressed={selected === r.id}
                className={`-mx-2 block w-[calc(100%+16px)] rounded-lg px-3 py-2.5 text-left outline-none transition-colors focus-visible:ring-3 sm:mx-0 sm:w-full ${selected === r.id ? "bg-[#e8f3ff]" : "hover:bg-[#f4f8fd]"}`}>
                <span className="flex items-start gap-2.5">
                  <SourceIcon source={r.source} size={15} className="mt-[3px]" />
                  <span className="min-w-0 flex-1">
                    <span className={`block text-[#0f1d3a] ${r.key ? "font-semibold" : ""}`}>{r.event}</span>
                    <span className="mt-0.5 block text-[13px] leading-relaxed text-neutral-700">“{r.quote}”</span>
                    <span className="mt-0.5 block text-[12.5px] text-neutral-600">{r.author}, {r.role}{r.internal ? ". Internal" : ""}</span>
                  </span>
                  <span className="shrink-0 text-[12.5px] text-neutral-600 tabular-nums">{time(r.at)}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

const STATE: Record<PromiseState, { label: string; cls: string }> = {
  kept: { label: "Kept", cls: "bg-[#e3f5ea] text-[#00642f]" },
  late: { label: "Late", cls: "bg-[#fdf0dc] text-[#8a4b00]" },
  missed: { label: "Missed", cls: "bg-[#fdeaea] text-[#b42318]" },
  "no-record": { label: "No record", cls: "bg-[#edf0f4] text-[#3d4f6b]" },
};

export function Promises({ c }: { c: Case }) {
  const { records } = useEvidence();
  const list = c.promises.filter((p) => records.has(p.made));
  if (!list.length) return <p className="rounded-lg border border-dashed border-[#c3d2e2] px-3 py-3 text-[13px] text-neutral-600">No promises were found in the records you kept.</p>;
  const kept = list.filter((p) => p.state === "kept").length;
  return (
    <div>
      <p className="text-neutral-700">{kept} of {list.length} {list.length === 1 ? "promise" : "promises"} kept on time. “No record” means nothing shows it happened, not that it didn&apos;t.</p>
      <ul className="mt-3 divide-y divide-[#e3eaf2] border-y border-[#e3eaf2]">
        {list.map((p) => (
          <li key={p.what} className="grid gap-x-5 gap-y-2 py-4 sm:grid-cols-[1fr_104px_84px]">
            <div className="min-w-0">
              <p className="font-semibold text-[#0f1d3a]">{p.what}</p>
              <p className="text-[13px] text-neutral-600">{p.by} to {p.to}{p.internal ? ", internal" : ""}</p>
              <p className="mt-1.5">{p.outcome}</p>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[13px] text-neutral-600">
                <span className="flex items-center gap-1.5">Promised <Cites ids={[p.made]} /></span>
                {p.proof.some((id) => records.has(id)) && <span className="flex items-center gap-1.5">Outcome <Cites ids={p.proof} /></span>}
              </div>
            </div>
            <p className="order-first text-[13px] sm:order-none"><span className="text-neutral-600">Due</span> <span className="font-medium tabular-nums sm:block">{p.due}</span></p>
            <p className="sm:text-right"><span className={`inline-block rounded-md px-2 py-0.5 text-[12.5px] font-medium ${STATE[p.state].cls}`}>{STATE[p.state].label}</span></p>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function Reply({ c }: { c: Case }) {
  const { cases, patchCase } = usePreview();
  const { records } = useEvidence();
  const text = cases[c.id].draft ?? c.reply;
  const edited = text !== c.reply;
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 2000); }
    catch { notify.error("Couldn't copy the reply", "Select the text and copy it yourself."); }
  };
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <p className="min-w-0 flex-1 basis-[220px] text-neutral-700">A draft suggested by AI for {c.contact}. Nothing is sent from here: copy it and reply from your mailbox.</p>
        {edited && <Button variant="ghost" onClick={() => patchCase(c.id, { draft: null })}>Restore the draft</Button>}
        <Button onClick={copy} className="min-w-[108px]">{copied ? <Check /> : <Copy />}{copied ? "Copied" : "Copy reply"}</Button>
      </div>
      <Textarea aria-label="Suggested reply to the customer" value={text} onChange={(e) => patchCase(c.id, { draft: e.target.value })} className="mt-3 field-sizing-content min-h-[260px] resize-y bg-white p-4 text-[14px] leading-relaxed md:text-[14px]" />
      <div className="mt-6 grid gap-7 sm:grid-cols-2">
        <section>
          <H>What the draft states</H>
          <ul className="mt-2 space-y-2.5">
            {c.replyClaims.map((x) => <li key={x.text}><p>{x.text}</p><div className="mt-1">{x.cites.some((id) => records.has(id)) ? <Cites ids={x.cites} /> : <span className="text-[13px] text-[#8a4b00]">You left out this evidence. Check before sending.</span>}</div></li>)}
          </ul>
        </section>
        {c.leftOut.length > 0 && (
          <section>
            <H>Kept out of the draft</H>
            <p className="mt-1 text-[13px] text-neutral-600">Internal, so the customer shouldn&apos;t read it.</p>
            <ul className="mt-2 list-disc space-y-1.5 pl-4 marker:text-neutral-400">{c.leftOut.map((x) => <li key={x}>{x}</li>)}</ul>
          </section>
        )}
      </div>
    </div>
  );
}

export function Records({ c, onRerun, onFind }: { c: Case; onRerun: () => void; onFind: () => void }) {
  const { cases, patchCase, sources, scene } = usePreview();
  const { select, selected } = useEvidence();
  const st = cases[c.id];
  /** Nguồn đang thu gọn; mặc định mở hết. */
  const [folded, setFolded] = useState<SourceId[]>([]);
  const changed = [...st.pendingExcluded].sort().join() !== [...st.excluded].sort().join();
  const toggle = (id: string) => patchCase(c.id, { pendingExcluded: st.pendingExcluded.includes(id) ? st.pendingExcluded.filter((x) => x !== id) : [...st.pendingExcluded, id] });
  return (
    <div>
      {changed && (
        <div className="mb-5 flex flex-wrap items-center gap-3 rounded-lg bg-[#e8f3ff] px-4 py-3">
          <p className="flex-1 basis-[200px] text-[#0f1d3a]">You changed the evidence. The findings are still based on the earlier set.</p>
          <Button onClick={onRerun} disabled={scene === "limit"}>Investigate again</Button>
        </div>
      )}
      <div className="space-y-6">
        {c.searches.map((s) => {
          const rows = c.records.filter((r) => r.source === s.source);
          const open = !folded.includes(s.source);
          const heading = (
            <>
              <span className="self-center"><SourceIcon source={s.source} size={15} /></span>
              <H>{SOURCES[s.source].name}</H>
              <span className="ml-auto text-[13px] text-neutral-600 tabular-nums">{s.failed || sources[s.source] === "off" ? "Not searched" : `${s.found} found, ${rows.length} relevant`}</span>
            </>
          );
          const chevron = "size-4 shrink-0 self-center text-neutral-500";
          return (
            <section key={s.source}>
              {rows.length > 0 ? (
                <button type="button" aria-expanded={open} onClick={() => setFolded((v) => (open ? [...v, s.source] : v.filter((x) => x !== s.source)))} className="flex w-full flex-wrap items-baseline gap-x-2 rounded-md text-left outline-none focus-visible:ring-3">
                  {open ? <ChevronDown className={chevron} /> : <ChevronRight className={chevron} />}
                  {heading}
                </button>
              ) : (
                <div className="flex flex-wrap items-baseline gap-x-2"><span aria-hidden className="size-4 shrink-0" />{heading}</div>
              )}
              <p className="mt-0.5 pl-6 text-[13px] text-neutral-600">{s.query}</p>
              {s.failed && <p className="mt-2 text-[13px] text-[#b42318]">{s.failed}. The findings may be missing internal messages. <button onClick={onRerun} className="font-medium text-[#0b68cb] underline underline-offset-4">Try again</button></p>}
              {rows.length > 0 && open && (
                <ul className="mt-2 divide-y divide-[#e3eaf2] border-y border-[#e3eaf2]">
                  {rows.map((r) => {
                    const out = st.pendingExcluded.includes(r.id);
                    return (
                      <li key={r.id} className={`flex items-center gap-2 ${selected === r.id ? "bg-[#e8f3ff]" : ""}`}>
                        <button onClick={() => select(r.id)} disabled={st.excluded.includes(r.id)} className="min-w-0 flex-1 px-2 py-2 text-left outline-none focus-visible:ring-3">
                          <span className={`block truncate ${out ? "text-neutral-500 line-through" : ""}`}>{r.event}</span>
                          <span className="block truncate text-[12.5px] text-neutral-600">{r.ref}, {longDay(r.at)}</span>
                        </button>
                        <Button variant="ghost" size="sm" onClick={() => toggle(r.id)} aria-label={`${out ? "Include" : "Leave out"}: ${r.event}`}>{out ? "Include" : "Leave out"}</Button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>
          );
        })}
      </div>
      <section className="mt-7">
        <H>Something missing?</H>
        <p className="mt-0.5 text-[13px] text-neutral-600">Tell the assistant what you expected to see, and let it look for it.</p>
        <Button variant="outline" onClick={onFind} className="mt-2 bg-white">Ask AI to find it</Button>
      </section>
    </div>
  );
}
