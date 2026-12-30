"use client";

import { SourceIcon } from "@/components/source-icon";
import { SOURCES, type Case, type Rec, type SourceId } from "@/lib/sample/types";
import { day, ms } from "@/lib/sample/format";
import { useEvidence } from "./cite";

/**
 * Toàn bộ vụ trên một hình: mỗi nền tảng một làn, mỗi chấm một bản ghi, vạch đứng là lúc khách gặp sự cố.
 * Chấm đậm là mốc quan trọng. Bấm chấm để đọc bản gốc.
 */
export function CaseStrip({ c, records, failed }: { c: Case; records: Rec[]; failed: SourceId[] }) {
  const { selected, select } = useEvidence();
  if (records.length < 3) return null;
  const from = ms(records[0].at), to = ms(records[records.length - 1].at);
  const x = (at: string) => ((ms(at) - from) / (to - from || 1)) * 100;
  const lanes = c.searches.map(({ source: s }) => {
    let last = -99;
    return { s, dots: records.filter((r) => r.source === s).map((r) => { last = Math.max(x(r.at), last + 3.6); return { r, x: last }; }) };
  });
  return (
    <figure aria-label="Every record on one timeline" className="rounded-lg border border-[#dbe4ee] bg-[#f8fafd] px-4 pt-3 pb-3">
      <div className="grid grid-cols-[20px_1fr] gap-x-3 sm:grid-cols-[76px_1fr]">
        <span />
        <div className="relative mx-3 h-5 text-[12px] font-medium text-[#b42318]">
          {c.incidents.map((n) => { const p = Math.max(0, x(n.at)); return <span key={n.at} className="absolute whitespace-nowrap" style={{ left: `${p}%`, transform: p < 8 ? "translateX(-8px)" : p > 78 ? "translateX(-70%)" : "translateX(-50%)" }}>{n.label}</span>; })}
        </div>
        <div>
          {lanes.map(({ s }) => <div key={s} className="flex h-8 items-center gap-2 text-[12px] text-neutral-700"><SourceIcon source={s} /><span className="hidden sm:inline">{SOURCES[s].name}</span></div>)}
        </div>
        <div className="relative">
          <div className="absolute inset-x-3 inset-y-0">
            {c.incidents.map((n) => <span key={n.at} aria-hidden className="absolute inset-y-0 w-px bg-[#e5a19a]" style={{ left: `${Math.max(0, x(n.at))}%` }} />)}
          </div>
          {lanes.map(({ s, dots }) => (
            <div key={s} className="relative h-8">
              <span aria-hidden className="absolute inset-x-0 top-1/2 h-px bg-[#dbe4ee]" />
              <div className="absolute inset-x-3 inset-y-0">
                {dots.map(({ r, x: left }) => (
                  <button key={r.id} onClick={() => select(r.id)} aria-pressed={selected === r.id} title={`${day(r.at)}: ${r.event}`} aria-label={`${SOURCES[s].name}, ${day(r.at)}: ${r.event}`}
                    className="group absolute top-0 grid h-8 w-5 -translate-x-1/2 place-items-center outline-none" style={{ left: `${Math.min(left, 100)}%` }}>
                    <span className={`rounded-full transition-transform group-hover:scale-125 group-focus-visible:ring-3 motion-reduce:transition-none ${r.key ? "size-3 bg-[#0091ff]" : "size-2.5 border-2 border-[#8fa6bf] bg-white"} ${selected === r.id ? "outline-2 outline-offset-2 outline-[#0f1d3a]" : ""}`} />
                  </button>
                ))}
              </div>
              {!dots.length && <span className="absolute top-1/2 left-3 -translate-y-1/2 bg-[#f8fafd] px-1.5 text-[12px] text-neutral-600">{failed.includes(s) ? "Couldn't be read" : "Nothing found"}</span>}
            </div>
          ))}
        </div>
        <span />
        <div className="mx-3 mt-1 flex justify-between text-[12px] text-neutral-600 tabular-nums"><span>{day(records[0].at)}</span><span>{day(records[records.length - 1].at)}</span></div>
      </div>
      <figcaption className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-[12px] text-neutral-600">
        <span className="flex items-center gap-1.5"><span className="size-3 rounded-full bg-[#0091ff]" />Turning point</span>
        <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full border-2 border-[#8fa6bf] bg-white" />Other record</span>
        {c.incidents.length > 0 && <span className="flex items-center gap-1.5"><span className="h-3 w-px bg-[#e5a19a]" />Customer affected</span>}
      </figcaption>
    </figure>
  );
}
