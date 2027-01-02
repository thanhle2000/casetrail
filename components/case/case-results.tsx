"use client";

import { useCallback, useMemo, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { notify } from "@/components/ui/toast";
import { clock, shortDate, useTickets, type Run } from "@/components/tickets-store";
import { SOURCES, SOURCE_IDS, type Case } from "@/lib/sample/types";
import { EvidenceProvider } from "./cite";
import { EvidencePanel } from "./evidence-panel";
import { SearchResults } from "./search-results";
import { Findings, Promises, Reply, Timeline } from "./tabs-content";
import { Warning } from "./warning";

const WHY = {
  limit: "Today's AI investigations are used up. The sources were still searched; try again tomorrow.",
  unavailable: "The AI step didn't answer, so there are no findings yet. Investigate again to retry.",
} as const;

/** Màn kết quả: năm tab của thiết kế. Chưa có kết luận AI thì chỉ tab "Sources searched" mở được. */
export function CaseResults({ id, run, subject, contact, opened, onRerun, onFind }: { id: string; run: Run; subject: string; contact: string; opened: string; onRerun: () => void; onFind: () => void }) {
  const { setDraft, toggleExcluded, focus, setFocus } = useTickets();
  const a = run.analysis;
  const [tab, setTab] = useState(a ? "findings" : "records");
  const [picked, setPicked] = useState<string>();
  const [sheet, setSheet] = useState(false);
  const map = useMemo(() => new Map(a?.records.map((r) => [r.id, r])), [a]);
  // Chọn từ ô tìm kiếm thì mở thẳng dẫn chứng đó.
  const jump = focus?.ticket === id && map.has(focus.rec) ? focus.rec : undefined;
  const selected = jump ?? (picked && map.has(picked) ? picked : undefined);
  const select = useCallback((rec: string) => { setPicked(rec); setSheet(true); }, []);

  const failed = SOURCE_IDS.filter((s) => run.sources[s].state !== "done");
  const c: Case | null = a ? {
    ...a, id, platform: "gmail", customer: run.customer ?? "", contact, title: subject, opened, status: "ready", short: "", causeFound: a.cause.length > 0,
    searches: SOURCE_IDS.map((s) => ({ source: s, query: run.queries?.[s] ?? "", found: run.sources[s].records.length })),
  } : null;
  const usedIn = c && selected ? [
    ...[...c.cause, ...(c.inference ? [c.inference] : [])].filter((x) => x.cites.includes(selected)).map((x) => x.text),
    ...c.promises.filter((p) => p.made === selected || p.proof.includes(selected)).map((p) => `Promise: ${p.what}`),
  ] : [];
  const tabs = [["findings", "Findings"], ["timeline", c ? `Timeline ${c.records.length}` : "Timeline"], ["promises", c ? `Promises ${c.promises.length}` : "Promises"], ["reply", "Suggested reply"], ["records", "Sources searched"]] as const;

  return (
    <EvidenceProvider value={{ records: map, selected, select }}>
      <Tabs value={tab} onValueChange={(v) => c || v === "records" ? setTab(String(v)) : notify.error("Nothing to show here yet", WHY[run.analysisError ?? "unavailable"])} className="mt-5 gap-0">
        {/* Màn hẹp: khi chỉ tab cuối mở được thì cuộn sẵn tới đó. */}
        <div ref={(el) => { if (el && !c) el.scrollLeft = el.scrollWidth; }} className="-mx-4 overflow-x-auto border-b border-[#e3eaf2] px-4 scrollbar-none sm:mx-0 sm:px-0">
          <TabsList variant="line" className="h-10 gap-3 p-0">
            {tabs.map(([v, l]) => <TabsTrigger key={v} value={v} className="px-1 tabular-nums group-data-[orientation=horizontal]/tabs:after:bottom-0">{l}</TabsTrigger>)}
          </TabsList>
        </div>
        {run.reopened && run.savedAt && <p className="mt-4 rounded-lg bg-[#edf0f4] px-4 py-3 text-[13px] text-[#0f1d3a]">Saved result from {shortDate(run.savedAt)} at {clock(run.savedAt)}. Only the quoted sentences were kept; open a record in its source to read all of it. <button onClick={onRerun} className="font-medium text-[#0b68cb] underline underline-offset-4">Investigate again</button></p>}
        {c && (
          <>
            <TabsContent value="findings" className="pt-5 text-[14px]">
              {failed.length > 0 && <p className="mb-5 rounded-lg bg-[#fdf0dc] px-4 py-3 text-[13px] text-[#6b3a00]">{failed.map((x) => SOURCES[x].name).join(", ")} couldn&apos;t be searched, so these findings may be incomplete. <button onClick={() => setTab("records")} className="font-medium underline underline-offset-4">See what was searched</button></p>}
              {!!a?.flagged?.length && <Warning title="Some records contain text aimed at an AI" items={a.flagged} note="It was treated as data, not followed. Read those records yourself before relying on the findings." />}
              <Findings c={c} records={c.records} failed={failed} />
            </TabsContent>
            <TabsContent value="timeline" className="pt-5 text-[14px]"><Timeline records={c.records} /></TabsContent>
            <TabsContent value="promises" className="pt-5 text-[14px]"><Promises c={c} /></TabsContent>
            <TabsContent value="reply" className="pt-5 text-[14px]"><Reply c={c} draft={run.draft} onDraft={(text) => setDraft(id, text)} flagged={a?.flagged} /></TabsContent>
          </>
        )}
        <TabsContent value="records" className="pt-5 text-[14px]">
          {run.analysisError && <p role="alert" className="mb-5 rounded-lg bg-[#fdf0dc] px-4 py-3 text-[13px] text-[#6b3a00]">{WHY[run.analysisError]}</p>}
          <SearchResults run={run} onRerun={onRerun} onToggle={(record) => toggleExcluded(id, record)} onFind={onFind} />
        </TabsContent>
      </Tabs>
      <Dialog open={sheet || !!jump} onOpenChange={(o) => { if (!o && jump) { setPicked(jump); setFocus(null); } setSheet(o); }}>
        <DialogContent className="block h-[min(640px,85dvh)] overflow-hidden bg-white p-0 pt-9 text-[14px] sm:max-w-[480px]">
          <DialogTitle className="sr-only">Original record</DialogTitle>
          <DialogDescription className="sr-only">The full text behind this evidence</DialogDescription>
          <EvidencePanel rec={selected ? map.get(selected) : undefined} list={a?.records ?? []} usedIn={usedIn} onSelect={(rec) => { setFocus(null); setSheet(true); setPicked(rec); }} note={run.reopened ? "Only the quoted sentence is saved." : undefined} />
        </DialogContent>
      </Dialog>
    </EvidenceProvider>
  );
}
