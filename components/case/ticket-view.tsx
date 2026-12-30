"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button, buttonVariants } from "@/components/ui/button";
import { Loader2 } from "@/components/icons";
import { clock, shortDate } from "@/components/tickets-store";
import { loadThread } from "@/app/(app)/ticket-actions";
import type { Thread } from "@/lib/tickets";

/** Chuỗi email của một ticket. Dựng lại theo `id` (dùng `key`) nên trạng thái đầu luôn là đang tải. */
export function TicketView({ id, main }: { id: string; main: boolean }) {
  const [thread, setThread] = useState<Thread | null>(null);
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let alive = true;
    loadThread(id).then((t) => alive && setThread(t), () => alive && setThread({ state: "error" }));
    return () => { alive = false; };
  }, [id, attempt]);
  const Title = main ? "h1" : "h2";

  if (!thread) return <div role="status" className="m-auto flex items-center gap-2 text-neutral-600"><Loader2 className="size-4 animate-spin motion-reduce:animate-none" />Loading the emails</div>;
  if (thread.state !== "ready") {
    const [title, text] = thread.state === "missing" ? ["This ticket isn't in your mailbox", "The thread may have been deleted or moved."]
      : thread.state === "error" ? ["Gmail didn't answer", "Your emails couldn't be read just now."]
      : ["Your mailbox isn't connected", "Connect Gmail again to read this ticket."];
    return (
      <div role="alert" className="m-auto max-w-[340px] p-6 text-center">
        <h2 className="text-[16px] font-semibold text-[#0f1d3a]">{title}</h2>
        <p className="mt-1 text-[13px] text-neutral-600">{text}</p>
        {thread.state === "error" && <Button className="mt-3" onClick={() => { setThread(null); setAttempt((n) => n + 1); }}>Try again</Button>}
        {main && <p><Link href="/" className="mt-3 inline-block text-[13px] font-medium text-[#0b68cb] underline underline-offset-4">Back to all cases</Link></p>}
      </div>
    );
  }
  return (
    <div className="min-w-0 flex-1 overflow-y-auto">
      <div className="mx-auto max-w-[880px] px-4 pt-5 pb-10 sm:px-7">
        {main && <Link href="/" className="mb-3 inline-block text-[13px] font-medium text-[#0b68cb] lg:hidden">Back to all cases</Link>}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e3eaf2] pb-5">
          <Title className="min-w-0 flex-1 text-[18px] font-semibold break-words text-[#0f1d3a]">{thread.subject}</Title>
          <a href={`https://mail.google.com/mail/u/0/#all/${id}`} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "outline", className: "bg-white" })}>Open in Gmail</a>
        </div>
        <ol aria-label="Emails in this ticket" className="flex flex-col gap-6 pt-5">
          {thread.mails.map((m) => (
            <li key={m.id} className="flex gap-3">
              <span aria-hidden className="grid size-9 shrink-0 place-items-center rounded-full bg-[#e8f3ff] text-[13px] font-semibold text-[#0b68cb]">{m.name.split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase()}</span>
              <div className="min-w-0 flex-1">
                <p className="break-words"><span className="font-semibold text-[#0f1d3a]">{m.name}</span> <span className="text-[13px] text-neutral-600">{m.email}</span></p>
                <p className="text-[13px] break-words text-neutral-600">To {m.to}, {shortDate(m.at)} at {clock(m.at)}</p>
                <div className="mt-2 max-w-[65ch] rounded-lg bg-[#f4f7fa] px-4 py-3 leading-relaxed break-words whitespace-pre-wrap">{m.body || "This email has no text."}</div>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}
