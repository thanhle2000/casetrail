"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Loader2, Search } from "@/components/icons";
import { SourceIcon } from "@/components/source-icon";
import { ConnectDialog } from "@/components/connect-dialog";
import { shortDate, useTickets } from "@/components/tickets-store";
import type { Ticket } from "@/lib/tickets";

/** Cột ticket: mỗi chuỗi email của khách là một dòng, mới nhất ở trên. */
export function TicketList({ open, id }: { open?: string; id?: string }) {
  const { state, tickets, more, loadingMore, loadMore, reload } = useTickets();
  const [q, setQ] = useState("");
  const [connecting, setConnecting] = useState(false);
  const Title = id ? "h2" : "h1";
  const term = q.trim().toLowerCase();
  const list = tickets.filter((t) => `${t.contact} ${t.email} ${t.subject}`.toLowerCase().includes(term));

  return (
    <section aria-label="Tickets" className={`w-full shrink-0 flex-col border-[#dbe4ee] bg-[#f8fafd] lg:flex lg:w-[312px] lg:border-r ${id ? "hidden" : "flex"}`}>
      <div className="px-4 pt-4 pb-3">
        <Title className="text-[18px] font-semibold text-[#0f1d3a]">Tickets</Title>
        {state === "ready" && tickets.length > 0 && (
          <label className="mt-3 flex h-8 items-center gap-2 rounded-lg border border-[#d3deea] bg-white px-2.5 focus-within:ring-3">
            <Search className="size-3.5 text-neutral-500" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Sender or subject" aria-label="Search tickets" className="min-w-0 flex-1 bg-transparent text-[13px] outline-none" />
          </label>
        )}
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-3">
        {state === "loading" && <ListLoading />}
        {state === "error" && (
          <div role="alert" className="mx-1 rounded-lg bg-[#fdf0dc] px-3 py-2.5 text-[13px] text-[#6b3a00]">
            <p className="font-medium">Gmail didn&apos;t answer, so your tickets can&apos;t be shown.</p>
            <button onClick={reload} className="mt-1 font-medium underline underline-offset-4 outline-none focus-visible:ring-3">Try again</button>
          </div>
        )}
        {(state === "off" || state === "expired") && (
          <div className="mx-1 rounded-lg border border-dashed border-[#c3d2e2] px-3 py-4">
            <p className="text-[13px] text-neutral-700">{state === "expired" ? "Access to your mailbox ran out. Sign in again to see your tickets." : "Connect Gmail to see customer emails as tickets."}</p>
            <div className="mt-3 flex items-center gap-2.5 rounded-lg border border-[#d3deea] bg-white py-2 pr-2 pl-3">
              <SourceIcon source="gmail" size={18} />
              <span className="flex-1 font-medium text-[#0f1d3a]">Gmail</span>
              <Button size="sm" onClick={() => setConnecting(true)} aria-label="Connect Gmail">{state === "expired" ? "Sign in again" : "Connect"}</Button>
            </div>
          </div>
        )}
        {state === "ready" && !tickets.length && <Note>No customer emails in your inbox right now.</Note>}
        {state === "ready" && tickets.length > 0 && !list.length && (
          <Note>No loaded ticket matches. <button onClick={() => setQ("")} className="font-medium text-[#0b68cb] underline underline-offset-4">Clear search</button></Note>
        )}
        <ul className="flex flex-col gap-1">
          {list.map((t) => <Row key={t.id} t={t} selected={open === t.id} explicit={!!id} />)}
        </ul>
        {more && (
          <Button variant="outline" className="mx-1 mt-2 w-[calc(100%-8px)] bg-white" aria-disabled={loadingMore} onClick={loadMore}>
            {loadingMore ? <><Loader2 className="animate-spin motion-reduce:animate-none" />Loading</> : "Load more"}
          </Button>
        )}
      </div>
      {connecting && <ConnectDialog id="gmail" onClose={() => setConnecting(false)} />}
    </section>
  );
}

const Note = ({ children }: { children: React.ReactNode }) => <p className="mx-1 mb-2 rounded-lg border border-dashed border-[#c3d2e2] px-3 py-3 text-[13px] text-neutral-600">{children}</p>;

function Row({ t, selected, explicit }: { t: Ticket; selected: boolean; explicit: boolean }) {
  return (
    <li>
      <Link href={`/case/${t.id}`} aria-current={selected && explicit ? "page" : undefined}
        className={`block rounded-lg px-3 py-2.5 outline-none transition-colors focus-visible:ring-3 ${selected ? "lg:bg-[#e3eefa]" : ""} hover:bg-[#edf3fa]`}>
        <span className="flex items-baseline gap-2">
          <span className="self-center"><SourceIcon source="gmail" size={13} /><span className="sr-only">Gmail</span></span>
          <span className="min-w-0 flex-1 truncate font-semibold text-[#0f1d3a]">{t.contact}</span>
          <time dateTime={t.opened} title="Created" className="shrink-0 text-[12px] text-neutral-600 tabular-nums"><span className="sr-only">Created </span>{shortDate(t.opened)}</time>
        </span>
        <span className="mt-0.5 block truncate text-[13px]">{t.subject}</span>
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
