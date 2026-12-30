"use client";

import { useCallback, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { MenuList, MenuRow } from "@/components/ui/menu-list";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Sheet, SheetTitle } from "@/components/ui/sheet";
import { notify } from "@/components/ui/toast";
import { ArrowLeft, MoreHorizontal } from "@/components/icons";
import { SourceIcon } from "@/components/source-icon";
import { usePreview, type RunStatus } from "@/components/preview-store";
import { SOURCES, SOURCE_IDS, type Case } from "@/lib/sample/types";
import { longDay, time } from "@/lib/sample/format";
import { CaseChat, FIND_OPENING } from "./case-chat";
import { EvidenceProvider } from "./cite";
import { EmailThread } from "./email-thread";
import { EvidencePanel } from "./evidence-panel";
import { RunProgress } from "./run-progress";
import { Findings, Promises, Records, Reply, Timeline } from "./tabs-content";

export function CasePane({ c, record, main }: { c: Case; record?: string; main: boolean }) {
  const { cases, patchCase, clearCase, sources, scene } = usePreview();
  const st = cases[c.id];
  const Title = main ? "h1" : "h2";
  const [tab, setTab] = useState("findings");
  const [sheet, setSheet] = useState(!!record);
  const [chatOpen, setChatOpen] = useState(false);

  const kept = useMemo(() => c.records.filter((r) => !st.excluded.includes(r.id)), [c.records, st.excluded]);
  const map = useMemo(() => new Map(kept.map((r) => [r.id, r])), [kept]);
  const [picked, setPicked] = useState(record);
  const selected = picked && map.has(picked) ? picked : undefined;
  const select = useCallback((id: string) => { setPicked(id); setSheet(true); }, []);

  const off = SOURCE_IDS.filter((s) => sources[s] === "off");
  const limited = scene === "limit";
  const run = () => { if (!limited) patchCase(c.id, { status: "running" }); };
  const done = () => {
    patchCase(c.id, { status: "ready", investigated: true, excluded: st.pendingExcluded });
    setTab("findings");
  };
  const remove = () => {
    clearCase(c.id);
    setTab("findings");
    notify.undo({ title: `${c.customer}: investigation deleted`, description: `You can undo this for 15 seconds. The email is still in ${SOURCES[c.platform].name}.`, onUndo: () => patchCase(c.id, st) });
  };

  const toggleClosed = () => {
    const closed = !st.closed;
    patchCase(c.id, { closed });
    notify.undo({ title: `${c.customer}: ticket ${closed ? "closed" : "reopened"}`, description: closed ? "Find it under Filters, Closed. Nothing changes in your mailbox." : "It is back in your open tickets.", onUndo: () => patchCase(c.id, { closed: !closed }) });
  };

  // Khung chat cố định đang hiện thì đưa con trỏ vào đó, không thì mở khung trượt.
  const aside = useRef<HTMLElement>(null);
  const findMissing = () => {
    if (st.chat.at(-1)?.lines[0].text !== FIND_OPENING[1].lines[0].text) patchCase(c.id, { chat: [...st.chat, ...FIND_OPENING] });
    const input = aside.current?.querySelector("input");
    if (input?.offsetParent) input.focus(); else setChatOpen(true);
  };

  const usedIn = selected ? [
    ...[...c.cause, ...(c.inference ? [c.inference] : [])].filter((x) => x.cites.includes(selected)).map((x) => x.text),
    ...c.promises.filter((p) => p.made === selected || p.proof.includes(selected)).map((p) => `Promise: ${p.what}`),
  ] : [];
  const panel = <EvidencePanel rec={selected ? map.get(selected) : undefined} list={kept} usedIn={usedIn} onSelect={setPicked} />;
  const counts = { promises: c.promises.filter((p) => map.has(p.made)).length };

  return (
    <EvidenceProvider value={{ records: map, selected, select }}>
      <div className="min-w-0 flex-1 overflow-y-auto">
        <div className="mx-auto max-w-[820px] px-4 pt-4 pb-10 sm:px-7 sm:pt-6">
          <Link href="/" className="mb-3 inline-flex items-center gap-1 text-[13px] font-medium text-[#0b68cb] lg:hidden"><ArrowLeft className="size-4" />All cases</Link>
          <header className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <div className="min-w-0 flex-1">
              <Title className="text-[18px] leading-snug font-semibold text-[#0f1d3a]">{c.customer}: {c.title}</Title>
              {/* Ticket chưa điều tra đã hiện thư kèm người gửi và giờ, nên không lặp lại ở đây. */}
              {st.status !== "new" && <p className="mt-1 text-[13px] text-neutral-600"><SourceIcon source={c.platform} size={13} className="mr-1.5 inline align-[-2px]" />{SOURCES[c.platform].name}, from {c.contact}, {longDay(c.opened)} at {time(c.opened)}{st.closed && <span className="ml-1.5 rounded-md bg-[#edf0f4] px-1.5 py-0.5 text-[12px] font-medium text-neutral-700">Closed</span>}</p>}
              {st.status === "new" && st.closed && <span className="mt-1 inline-block rounded-md bg-[#edf0f4] px-1.5 py-0.5 text-[12px] font-medium text-neutral-700">Closed</span>}
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-1.5 sm:justify-end">
              {/* Một nút chính theo trạng thái; phần còn lại nằm trong menu ba chấm. */}
              {st.status === "new" && <Button onClick={run} disabled={limited || off.length === SOURCE_IDS.length}>Investigate</Button>}
              {st.status !== "new" && <Button variant="outline" onClick={toggleClosed} className="bg-white">{st.closed ? "Reopen" : "Close ticket"}</Button>}
              <CaseMenu status={st.status} closed={st.closed} limited={limited} onAsk={() => setChatOpen(true)} onToggleClosed={toggleClosed} onRerun={run} onDelete={remove} />
            </div>
          </header>

          {limited && <p role="alert" className="mt-4 rounded-lg bg-[#edf0f4] px-4 py-3 text-[13px]">You&apos;ve used today&apos;s 5 investigations. You can start again tomorrow at 00:00. Everything already investigated stays open.</p>}

          <div className="mt-5">
            {st.status === "new" && <EmailThread c={c} />}
            {st.status === "running" && <RunProgress c={c} off={off} onDone={done} onCancel={() => patchCase(c.id, { status: st.investigated ? "ready" : "new" })} />}
            {st.status === "ready" && (
              <Tabs value={tab} onValueChange={(v) => setTab(String(v))} className="gap-0">
                <div className="-mx-4 overflow-x-auto border-b border-[#e3eaf2] px-4 scrollbar-none sm:mx-0 sm:px-0">
                  <TabsList variant="line" className="h-10 gap-3 p-0">
                    {([["findings", "Findings"], ["timeline", `Timeline ${kept.length}`], ["promises", `Promises ${counts.promises}`], ["reply", "Suggested reply"], ["records", "Sources searched"]] as const).map(([v, l]) => (
                      <TabsTrigger key={v} value={v} className="px-1 tabular-nums group-data-[orientation=horizontal]/tabs:after:bottom-0">{l}</TabsTrigger>
                    ))}
                  </TabsList>
                </div>
                <TabsContent value="findings" className="pt-5 text-[14px]"><MissingNote c={c} onOpen={() => setTab("records")} /><Findings c={c} records={kept} failed={c.searches.filter((s) => s.failed).map((s) => s.source)} /></TabsContent>
                <TabsContent value="timeline" className="pt-5 text-[14px]"><Timeline records={kept} /></TabsContent>
                <TabsContent value="promises" className="pt-5 text-[14px]"><Promises c={c} /></TabsContent>
                <TabsContent value="reply" className="pt-5 text-[14px]"><Reply c={c} /></TabsContent>
                <TabsContent value="records" className="pt-5 text-[14px]"><Records c={c} onRerun={run} onFind={findMissing} /></TabsContent>
              </Tabs>
            )}
          </div>
        </div>
      </div>

      <aside ref={aside} aria-label="Assistant" className="hidden w-[340px] shrink-0 border-l border-[#dbe4ee] bg-[#f8fafd] xl:block"><CaseChat c={c} onInvestigate={limited || off.length === SOURCE_IDS.length ? undefined : run} /></aside>
      <Sheet open={chatOpen} onOpenChange={setChatOpen} className="bg-[#f8fafd] text-[14px]">
        <SheetTitle className="sr-only">Assistant</SheetTitle>
        <CaseChat c={c} onInvestigate={limited || off.length === SOURCE_IDS.length ? undefined : () => { setChatOpen(false); run(); }} />
      </Sheet>
      <Dialog open={sheet} onOpenChange={setSheet}>
        <DialogContent className="block h-[min(640px,85dvh)] overflow-hidden bg-white p-0 pt-9 text-[14px] sm:max-w-[480px]">
          <DialogTitle className="sr-only">Original record</DialogTitle>
          <DialogDescription className="sr-only">The full text behind this evidence</DialogDescription>
          {panel}
        </DialogContent>
      </Dialog>
    </EvidenceProvider>
  );
}

function MissingNote({ c, onOpen }: { c: Case; onOpen: () => void }) {
  const failed = c.searches.filter((s) => s.failed);
  if (!failed.length) return null;
  return <p className="mb-5 rounded-lg bg-[#fdf0dc] px-4 py-3 text-[13px] text-[#6b3a00]">{failed.map((s) => SOURCES[s.source].name).join(", ")} couldn&apos;t be read, so these findings may be incomplete. <button onClick={onOpen} className="font-medium underline underline-offset-4">See what was searched</button></p>;
}

function CaseMenu({ status, closed, limited, onAsk, onToggleClosed, onRerun, onDelete }: { status: RunStatus; closed: boolean; limited: boolean; onAsk: () => void; onToggleClosed: () => void; onRerun: () => void; onDelete: () => void }) {
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  return (
    <>
      <Popover open={open} onOpenChange={setOpen}>
        {/* Lúc đang điều tra, trên màn rộng menu không còn mục nào nên ẩn luôn. */}
        <PopoverTrigger render={<Button variant="outline" size="icon" aria-label="More actions" className={`bg-white ${status === "running" ? "xl:hidden" : ""}`} />}><MoreHorizontal /></PopoverTrigger>
        <PopoverContent align="end" className="w-60 bg-white p-1.5">
          <MenuList>
            <MenuRow value="ask" className="xl:hidden" onClick={() => { setOpen(false); onAsk(); }}>Ask AI</MenuRow>
            {status === "new" && <MenuRow value="close" onClick={() => { setOpen(false); onToggleClosed(); }}>{closed ? "Reopen" : "Close ticket"}</MenuRow>}
            {status === "ready" && <MenuRow value="rerun" disabled={limited} className="disabled:opacity-50" onClick={() => { setOpen(false); onRerun(); }}>Investigate again</MenuRow>}
            {status === "ready" && <MenuRow value="delete" onClick={() => { setOpen(false); setConfirm(true); }}><span className="text-[#b42318]">Delete this investigation</span></MenuRow>}
          </MenuList>
        </PopoverContent>
      </Popover>
      <Dialog open={confirm} onOpenChange={setConfirm}>
        <DialogContent className="bg-white sm:max-w-[420px]">
          <DialogTitle>Delete this investigation?</DialogTitle>
          <DialogDescription>The findings, quotes and reply draft are removed. The ticket stays in your list, and nothing changes in your mailbox or any other source.</DialogDescription>
          <div className="flex justify-end gap-2"><Button variant="outline" onClick={() => setConfirm(false)}>Keep it</Button><Button variant="destructive" onClick={() => { setConfirm(false); onDelete(); }}>Delete</Button></div>
        </DialogContent>
      </Dialog>
    </>
  );
}
