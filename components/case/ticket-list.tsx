"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Filter, Loader2, Search, X } from "@/components/icons";
import { SourceIcon } from "@/components/source-icon";
import { ConnectDialog } from "@/components/connect-dialog";
import { PAGE, matches, usePreview, type Filters } from "@/components/preview-store";
import { PLATFORMS, SOURCES, type Case } from "@/lib/sample/types";

/** "2026-12-28T09:05" thành "28 Dec". */
const day = (at: string) => new Date(at).toLocaleDateString("en-GB", { day: "numeric", month: "short" });
const STATE: [Filters["state"], string][] = [["open", "Open"], ["closed", "Closed"]];
const PROGRESS: [Filters["progress"], string][] = [["any", "All"], ["new", "Not investigated"], ["done", "Investigated"]];

/** Cột ticket: ô tìm và nút lọc; bộ lọc đang bật hiện thành thẻ gỡ được. */
export function TicketList({ open, id }: { open?: string; id?: string }) {
  const { scene, setScene, cases, sources, tickets, filters, setFilters, shown, loadingMore, loadMore } = usePreview();
  const Title = id ? "h2" : "h1";
  // Chưa nối hộp thư: hiện khung nối nhanh.
  const noMailbox = PLATFORMS.every((p) => sources[p] === "off");
  const blocked = scene === "loading" || scene === "empty" || noMailbox;
  const found = tickets.filter((c) => matches(c, filters, cases[c.id]));
  // Tìm bằng chữ thì ra mọi kết quả, kể cả phần chưa tải về danh sách.
  const list = filters.q.trim() ? found : found.slice(0, shown);
  const left = found.length - list.length;
  const closedView = filters.state === "closed";
  const active = [
    ...(closedView ? [{ key: "state", label: "Closed", clear: () => setFilters({ state: "open" }) }] : []),
    ...(filters.progress === "any" ? [] : [{ key: "progress", label: PROGRESS.find(([v]) => v === filters.progress)![1], clear: () => setFilters({ progress: "any" }) }]),
  ];
  const clearAll = () => setFilters({ q: "", progress: "any", state: "open" });

  return (
    <section aria-label={closedView ? "Closed tickets" : "Open tickets"} className={`w-full shrink-0 flex-col border-[#dbe4ee] bg-[#f8fafd] lg:flex lg:w-[312px] lg:border-r ${id ? "hidden" : "flex"}`}>
      <div className="px-4 pt-4 pb-3">
        <Title className="text-[18px] font-semibold text-[#0f1d3a]">{closedView ? "Closed tickets" : "Open tickets"}</Title>
        {!blocked && (
          <>
            <div className="mt-3 flex gap-2">
              <label className="flex h-8 min-w-0 flex-1 items-center gap-2 rounded-lg border border-[#d3deea] bg-white px-2.5 focus-within:ring-3">
                <Search className="size-3.5 text-neutral-500" />
                <input value={filters.q} onChange={(e) => setFilters({ q: e.target.value })} placeholder="Customer or subject" aria-label="Search tickets" className="min-w-0 flex-1 bg-transparent text-[13px] outline-none" />
              </label>
              <FilterMenu count={active.length} />
            </div>
            {active.length > 0 && (
              <ul className="mt-2 flex flex-wrap items-center gap-1.5">
                {active.map((a) => (
                  <li key={a.key}><button onClick={a.clear} aria-label={`Remove filter: ${a.label}`} className="flex h-6 items-center gap-1 rounded-md bg-[#e8f3ff] pr-1.5 pl-2 text-[12px] font-medium text-[#0b68cb] outline-none hover:bg-[#d8ebff] focus-visible:ring-3">{a.label}<X className="size-3" /></button></li>
                ))}
              </ul>
            )}
          </>
        )}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
        {scene === "loading" && <ListLoading />}
        {scene === "error" && (
          <div role="alert" className="mx-1 mb-2 rounded-lg bg-[#fdf0dc] px-3 py-2.5 text-[13px] text-[#6b3a00]">
            <p className="font-medium">Gmail didn&apos;t answer, so its emails are missing here.</p>
            <button onClick={() => setScene("normal")} className="mt-1 font-medium underline underline-offset-4">Try again</button>
          </div>
        )}
        {noMailbox && scene !== "loading" && <ConnectMail ids={[...PLATFORMS]} />}
        {scene === "empty" && !noMailbox && <Note>No open tickets in your mailbox right now.</Note>}
        {!blocked && !list.length && (
          closedView && !filters.q && filters.progress === "any" ? <Note>No closed tickets. <button onClick={clearAll} className="font-medium text-[#0b68cb] underline underline-offset-4">See open tickets</button></Note>
          : <Note>No ticket matches. <button onClick={clearAll} className="font-medium text-[#0b68cb] underline underline-offset-4">Clear filters</button></Note>
        )}
        {!blocked && (
          <ul className="flex flex-col gap-1">
            {list.map((c) => <Row key={c.id} c={c} selected={open === c.id} explicit={!!id} />)}
          </ul>
        )}
        {!blocked && left > 0 && (
          <Button variant="outline" className="mx-1 mt-2 w-[calc(100%-8px)] bg-white" aria-disabled={loadingMore} onClick={loadMore}>
            {loadingMore ? <><Loader2 className="animate-spin motion-reduce:animate-none" />Loading</> : `Load ${Math.min(PAGE, left)} more`}
          </Button>
        )}
      </div>
    </section>
  );
}

/** Nối nhanh hộp thư ngay trong cột ticket. */
function ConnectMail({ ids }: { ids: Case["platform"][] }) {
  const { setSource } = usePreview();
  const [connecting, setConnecting] = useState<Case["platform"] | null>(null);
  return (
    <div className="mx-1 rounded-lg border border-dashed border-[#c3d2e2] px-3 py-4">
      <p className="text-[13px] text-neutral-700">Connect {SOURCES[ids[0]].name} to see customer emails as tickets.</p>
      <ul className="mt-3 flex flex-col gap-2">
        {ids.map((id) => (
          <li key={id} className="flex items-center gap-2.5 rounded-lg border border-[#d3deea] bg-white py-2 pr-2 pl-3">
            <SourceIcon source={id} size={18} />
            <span className="flex-1 font-medium text-[#0f1d3a]">{SOURCES[id].name}</span>
            <Button size="sm" onClick={() => setConnecting(id)} aria-label={`Connect ${SOURCES[id].name}`}>Connect</Button>
          </li>
        ))}
      </ul>
      <button onClick={() => ids.forEach((id) => setSource(id, "sample"))} className="mt-3 text-[12.5px] font-medium text-[#0b68cb] underline underline-offset-4 outline-none focus-visible:ring-3">Use sample data instead</button>
      {connecting && <ConnectDialog id={connecting} onClose={() => setConnecting(null)} />}
    </div>
  );
}

function FilterMenu({ count }: { count: number }) {
  const { filters, setFilters } = usePreview();
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger render={<Button variant="outline" size="icon" aria-label={count ? `Filters, ${count} on` : "Filters"} className="relative bg-white" />}>
        <Filter />
        {count > 0 && <span aria-hidden className="absolute -top-1 -right-1 grid size-4 place-items-center rounded-full bg-[#0077d6] text-[10px] font-semibold text-white">{count}</span>}
      </PopoverTrigger>
      <PopoverContent align="end" className="w-64 gap-3 bg-white p-3">
        <Choice label="Status" options={STATE} value={filters.state} onChange={(state) => setFilters({ state })} />
        <Choice label="Investigation" options={PROGRESS} value={filters.progress} onChange={(progress) => setFilters({ progress })} />
      </PopoverContent>
    </Popover>
  );
}

function Choice<T extends string>({ label, options, value, onChange }: { label: string; options: [T, string][]; value: T; onChange: (v: T) => void }) {
  return (
    <fieldset>
      <legend className="text-[12px] font-semibold text-neutral-600">{label}</legend>
      <div className="mt-1.5 flex flex-wrap gap-1.5">
        {options.map(([v, l]) => (
          <button key={v} type="button" aria-pressed={value === v} onClick={() => onChange(v)} className={`h-7 rounded-md border px-2 text-[12.5px] outline-none focus-visible:ring-3 ${value === v ? "border-[#0091ff] bg-[#e8f3ff] font-medium text-[#0b68cb]" : "border-[#d3deea] bg-white text-neutral-700 hover:bg-[#f4f8fd]"}`}>{l}</button>
        ))}
      </div>
    </fieldset>
  );
}

const Note = ({ children }: { children: React.ReactNode }) => <p className="mx-1 rounded-lg border border-dashed border-[#c3d2e2] px-3 py-3 text-[13px] text-neutral-600">{children}</p>;

function Row({ c, selected, explicit }: { c: Case; selected: boolean; explicit: boolean }) {
  return (
    <li>
      <Link href={`/case/${c.id}`} aria-current={selected && explicit ? "page" : undefined}
        className={`relative block rounded-lg px-3 py-2.5 outline-none transition-colors focus-visible:ring-3 ${selected ? "lg:bg-[#e3eefa]" : ""} hover:bg-[#edf3fa]`}>
        <span className="flex items-baseline gap-2">
          <span className="self-center" title={SOURCES[c.platform].name}><SourceIcon source={c.platform} size={13} /><span className="sr-only">{SOURCES[c.platform].name}</span></span>
          <span className="min-w-0 flex-1 truncate font-semibold text-[#0f1d3a]">{c.customer}</span>
          <time dateTime={c.opened} title="Created" className="shrink-0 text-[12px] text-neutral-600 tabular-nums"><span className="sr-only">Created </span>{day(c.opened)}</time>
        </span>
        <span className="mt-0.5 block truncate text-[13px]">{c.title}</span>
      </Link>
    </li>
  );
}

function ListLoading() {
  return (
    <div role="status" aria-label="Loading tickets" className="flex flex-col gap-1">
      {[0, 1, 2, 3].map((i) => (
        <div key={i} className="space-y-2 px-3 py-3"><div className="h-3.5 w-2/5 rounded bg-[#dfe7f0]" /><div className="h-3 w-full rounded bg-[#e8eef5]" /><div className="h-3 w-3/5 rounded bg-[#e8eef5]" /></div>
      ))}
    </div>
  );
}
