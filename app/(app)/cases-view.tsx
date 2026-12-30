"use client";

import Link from "next/link";
import { Inbox } from "@/components/icons";
import { CasePane } from "@/components/case/case-pane";
import { TicketList } from "@/components/case/ticket-list";
import { matches, usePreview } from "@/components/preview-store";
import { PLATFORMS } from "@/lib/sample/types";

/** Danh sách ticket chưa đóng và vụ đang mở. Trên điện thoại mỗi lúc chỉ hiện một phần. */
export function CasesView({ id, record }: { id?: string; record?: string }) {
  const { scene, tickets, filters, cases, sources } = usePreview();
  const noMailbox = PLATFORMS.every((p) => sources[p] === "off");
  const blocked = scene === "loading" || scene === "empty";
  const open = blocked ? undefined : id ? tickets.find((c) => c.id === id) : (tickets.find((c) => matches(c, filters, cases[c.id])) ?? tickets.find((t) => !cases[t.id].closed));

  return (
    <>
      <TicketList open={open?.id} id={id} />
      <section aria-label="Case" className={`min-w-0 flex-1 lg:flex ${id ? "flex" : "hidden"}`}>
        {open ? <CasePane key={open.id} c={open} record={record} main={!!id} /> : (
          <div className="m-auto max-w-[340px] p-6 text-center">
            <Inbox className="mx-auto size-6 text-neutral-400" />
            <h2 className="mt-3 text-[16px] font-semibold text-[#0f1d3a]">{scene === "loading" ? "Loading your open tickets" : id && !blocked ? "This ticket isn't in your list" : "Nothing to investigate"}</h2>
            <p className="mt-1 text-[13px] text-neutral-600">{scene === "loading" ? "The newest ticket opens here." : id && !blocked ? "It may be closed, or its mailbox isn't connected." : noMailbox ? "Connect a mailbox to see your tickets." : "Every open customer email shows up here as a ticket."}</p>
            {id && <Link href="/" className="mt-3 inline-block text-[13px] font-medium text-[#0b68cb] underline underline-offset-4">Back to all cases</Link>}
          </div>
        )}
      </section>
    </>
  );
}
