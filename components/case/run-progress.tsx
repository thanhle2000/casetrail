"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Check, Search } from "@/components/icons";
import { SourceIcon } from "@/components/source-icon";
import { SOURCES, type Case, type SourceId } from "@/lib/sample/types";

const STEP_MS = 850;

/**
 * Màn đang điều tra: ticket ở giữa, mỗi nguồn là một điểm quanh nó; nguồn đang tìm thì gửi chấm sáng về giữa.
 * Bản xem thử: chạy từng bước theo đồng hồ, không gọi nguồn nào.
 */
export function RunProgress({ c, off, onDone, onCancel }: { c: Case; off: SourceId[]; onDone: () => void; onCancel: () => void }) {
  const [step, setStep] = useState(0);
  const n = c.searches.length;
  const last = n + 2;
  useEffect(() => {
    const t = setTimeout(() => (step >= last ? onDone() : setStep(step + 1)), STEP_MS);
    return () => clearTimeout(t);
  }, [step, last, onDone]);

  const nodes = c.searches.map((s, i) => {
    const angle = ((-90 + (i * 360) / n) * Math.PI) / 180;
    const bad = !!s.failed || off.includes(s.source);
    return {
      ...s, bad,
      // Làm tròn để máy chủ và trình duyệt ra cùng một số.
      x: Math.round((50 + 37 * Math.cos(angle)) * 10) / 10,
      y: Math.round((50 + 30 * Math.sin(angle)) * 10) / 10,
      result: off.includes(s.source) ? "Not connected" : s.failed ? "No answer" : `${s.found} found`,
    };
  });
  const now = step < n
    ? { title: `Searching ${SOURCES[nodes[step].source].name}`, sub: nodes[step].query }
    : step === n
      ? { title: "Putting the records in order", sub: "Dates, people, promises and what the customer was told" }
      : { title: "Checking every quote against the original", sub: "Anything that doesn't match is dropped" };
  const found = nodes.slice(0, step).reduce((sum, s) => sum + (s.bad ? 0 : s.found), 0);

  return (
    <div className="mx-auto max-w-[620px] text-center">
      <h2 className="text-[20px] font-semibold text-[#0f1d3a]">Investigating {c.customer}</h2>
      <p className="mt-1 text-neutral-600">You can open another case while this runs.</p>

      <div className="relative mt-4 h-[340px]">
        <svg aria-hidden className="absolute inset-0 size-full" viewBox="0 0 100 100" preserveAspectRatio="none">
          {nodes.map((s, i) => (
            <line key={s.source} x1={s.x} y1={s.y} x2="50" y2="50" vectorEffect="non-scaling-stroke" strokeLinecap="round"
              stroke={i > step ? "#d3deea" : s.bad && i < step ? "#d9a441" : "#0091ff"} strokeWidth={i === step ? 2 : 1.5}
              strokeDasharray={i === step ? "6 6" : i > step || s.bad ? "2 6" : undefined}
              className={`transition-[stroke] duration-500 ${i === step ? "animate-[investigate-flow_0.6s_linear_infinite] motion-reduce:animate-none" : ""}`} />
          ))}
        </svg>

        {/* Chấm sáng chạy từ nguồn đang tìm về giữa; khi sắp xếp và kiểm câu trích thì mọi nguồn cùng gửi. */}
        {nodes.map((s, i) => !s.bad && (i === step || step >= n) && [0, 1, 2].map((k) => (
          <span key={`${s.source}-${k}`} aria-hidden style={{ "--x": `${s.x}%`, "--y": `${s.y}%`, animationDelay: `${k * 0.3 + i * 0.07}s` } as React.CSSProperties}
            className="absolute -mt-1 -ml-1 size-2 animate-[investigate-travel_0.9s_ease-in_infinite] rounded-full bg-[#0091ff] opacity-0 shadow-[0_0_8px_2px_rgba(0,145,255,0.55)] motion-reduce:hidden" />
        )))}

        <div className="absolute top-1/2 left-1/2 grid size-[120px] -translate-x-1/2 -translate-y-1/2 place-items-center">
          <span aria-hidden className="absolute inset-0 animate-[spin_2.2s_linear_infinite] rounded-full bg-[conic-gradient(from_0deg,transparent_0deg,rgba(0,145,255,0.35)_110deg,transparent_111deg)] motion-reduce:hidden" />
          <span aria-hidden className="absolute inset-4 animate-ping rounded-full bg-[#0091ff]/15 [animation-duration:1.8s] motion-reduce:hidden" />
          <span aria-hidden className="absolute inset-2 rounded-full border border-[#bfe0ff]" />
          <span className="relative grid size-[68px] place-items-center rounded-full bg-[#0091ff] text-white shadow-lg shadow-blue-600/30">
            {step > n ? <Check className="size-7" /> : <Search className="size-7" />}
          </span>
        </div>

        {nodes.map((s, i) => (
          <div key={s.source} style={{ left: `${s.x}%`, top: `${s.y}%`, animationDelay: `${i * 80}ms` }} className="absolute size-0 animate-[investigate-in_0.4s_ease-out_both] motion-reduce:animate-none">
            <span className={`absolute -top-6 -left-6 grid size-12 place-items-center rounded-full border-2 bg-white transition-all duration-500 ${i === step ? "scale-110 border-[#0091ff] shadow-[0_0_0_6px_rgba(0,145,255,0.15)]" : i < step ? (s.bad ? "border-[#d9a441]" : "border-[#0091ff]") : "border-[#d3deea] grayscale"}`}>
              <SourceIcon source={s.source} size={20} />
              {i < step && !s.bad && <span className="absolute -right-1 -bottom-1 grid size-[18px] animate-[investigate-in_0.3s_ease-out_both] place-items-center rounded-full bg-[#008844] text-white motion-reduce:animate-none"><Check className="size-3" /></span>}
            </span>
            <span className={`absolute left-0 w-28 -translate-x-1/2 leading-tight ${s.y < 50 ? "bottom-8" : "top-8"}`}>
              <span className="block text-[13px] font-medium text-[#0f1d3a]">{SOURCES[s.source].name}</span>
              <span className={`block text-[12px] tabular-nums ${s.bad && i < step ? "text-[#8a4b00]" : "text-neutral-600"}`}>{i < step ? s.result : i === step ? "Searching…" : "Waiting"}</span>
            </span>
          </div>
        ))}
      </div>

      <div role="status" aria-live="polite" className="mt-2 min-h-[44px]">
        <p key={now.title} className="animate-[investigate-in_0.35s_ease-out_both] font-medium text-[#0f1d3a] motion-reduce:animate-none">{now.title}</p>
        <p className="text-[13px] text-neutral-600">{now.sub}</p>
      </div>
      <div role="progressbar" aria-label="Investigation progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round((step / (last || 1)) * 100)} className="mx-auto mt-3 h-1.5 max-w-[360px] overflow-hidden rounded-full bg-[#e8f3ff]">
        <div className="h-full rounded-full bg-[#0091ff] transition-[width] duration-700 ease-out motion-reduce:transition-none" style={{ width: `${Math.round(((step + 1) / (last + 1)) * 100)}%` }} />
      </div>
      <p className="mt-2 text-[12.5px] text-neutral-600 tabular-nums">{found} {found === 1 ? "record" : "records"} found so far</p>
      <Button variant="outline" className="mt-3 bg-white" onClick={onCancel}>Stop</Button>
    </div>
  );
}
