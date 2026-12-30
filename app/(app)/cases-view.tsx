"use client";

import { Inbox } from "@/components/icons";
import { TicketList } from "@/components/case/ticket-list";
import { TicketView } from "@/components/case/ticket-view";
import { useTickets } from "@/components/tickets-store";

/** Danh sách ticket và chuỗi email đang mở. Trên điện thoại mỗi lúc chỉ hiện một phần. */
export function CasesView({ id }: { id?: string }) {
  const { state, tickets, closed } = useTickets();
  const open = id ?? tickets.find((t) => !closed?.includes(t.id))?.id;

  return (
    <>
      <TicketList open={open} id={id} />
      <section aria-label="Case" className={`min-w-0 flex-1 lg:flex ${id ? "flex" : "hidden"}`}>
        {open ? <TicketView key={open} id={open} main={!!id} /> : (
          <div className="m-auto max-w-[340px] p-6 text-center">
            <Inbox className="mx-auto size-6 text-neutral-400" />
            <h2 className="mt-3 text-[16px] font-semibold text-[#0f1d3a]">{state === "loading" ? "Loading your tickets" : "No ticket to show"}</h2>
            <p className="mt-1 text-[13px] text-neutral-600">{state === "loading" ? "The newest ticket opens here." : tickets.length ? "Every loaded ticket is closed." : "Every customer email in your mailbox shows up as a ticket."}</p>
          </div>
        )}
      </section>
    </>
  );
}
