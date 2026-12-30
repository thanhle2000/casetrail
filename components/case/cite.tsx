"use client";

import { createContext, useContext } from "react";
import { SourceIcon } from "@/components/source-icon";
import { SOURCES, type Rec } from "@/lib/sample/types";
import { day } from "@/lib/sample/format";

type EvidenceCtx = { records: Map<string, Rec>; selected?: string; select: (id: string) => void };
const Ctx = createContext<EvidenceCtx | null>(null);
export const EvidenceProvider = Ctx.Provider;
export function useEvidence() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useEvidence must be used inside EvidenceProvider");
  return v;
}

/** Nút dẫn chứng: bấm để đọc câu gốc. Bản ghi đã bị người dùng loại thì không hiện. */
export function Cites({ ids }: { ids: string[] }) {
  const { records, selected, select } = useEvidence();
  return (
    <span className="inline-flex flex-wrap gap-1 align-middle">
      {ids.map((id) => {
        const r = records.get(id);
        if (!r) return null;
        const on = selected === id;
        return (
          <button key={id} onClick={() => select(id)} aria-pressed={on} aria-label={`Evidence: ${SOURCES[r.source].name}, ${day(r.at)}, ${r.author}`}
            className={`inline-flex h-6 items-center gap-1.5 rounded-md border px-1.5 text-[12px] font-medium whitespace-nowrap text-[#0f1d3a] outline-none transition-colors focus-visible:ring-3 ${on ? "border-[#0091ff] bg-[#e8f3ff]" : "border-[#d3deea] bg-white hover:border-[#0091ff]"}`}>
            <SourceIcon source={r.source} size={12} />{day(r.at)}
          </button>
        );
      })}
    </span>
  );
}
