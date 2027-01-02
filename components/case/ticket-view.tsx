"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Loader2 } from "@/components/icons";
import { clock, shortDate, useTickets } from "@/components/tickets-store";
import { notify } from "@/components/ui/toast";
import { Sheet, SheetTitle } from "@/components/ui/sheet";
import { TicketChat } from "./ticket-chat";
import { Sparkles } from "@/components/animate-ui/icons/hugeicons/sparkles";
import { loadNotes } from "@/app/(app)/reply-actions";
import type { Note } from "@/lib/reply";
import { MailList } from "./mail-list";
import { draftIssues } from "@/lib/guard";
import { ReplyDialog } from "./reply-dialog";
import { TicketMenu } from "./ticket-actions-menu";
import { SearchProgress } from "./search-progress";
import { CaseResults } from "./case-results";
import { SourceIcon } from "@/components/source-icon";
import { SOURCES } from "@/lib/sample/types";
import { loadThread } from "@/app/(app)/ticket-actions";
import type { Thread } from "@/lib/tickets";

/* Cột trợ lý trên màn rộng: thu gọn hay không được nhớ trong trình duyệt, dùng chung cho mọi ticket. */
const CHAT_KEY = "casetrail.chat";
const chatListeners = new Set<() => void>();
const onChatPref = (f: () => void) => { chatListeners.add(f); return () => { chatListeners.delete(f); }; };
const chatHidden = () => { try { return localStorage.getItem(CHAT_KEY) === "hidden"; } catch { return false; } };
const hideChat = (hidden: boolean) => {
  try { localStorage.setItem(CHAT_KEY, hidden ? "hidden" : "shown"); } catch {}
  chatListeners.forEach((f) => f());
};

/** Chuỗi email của một ticket. Dựng lại theo `id` (dùng `key`) nên trạng thái đầu luôn là đang tải. */
export function TicketView({ id, main }: { id: string; main: boolean }) {
  const [thread, setThread] = useState<Thread | null>(null);
  const [attempt, setAttempt] = useState(0);
  const { closed, saving, setClosed, runs, investigate, open, forget, startFind, version } = useTickets();
  const run = runs[id];
  const status = !run ? "new" : run.status;
  const isClosed = !!closed?.includes(id);
  const [chatOpen, setChatOpen] = useState(false);
  const hidden = useSyncExternalStore(onChatPref, chatHidden, () => false);
  const [replying, setReplying] = useState(false);
  const [notes, setNotes] = useState<Note[]>([]);
  useEffect(() => {
    let alive = true;
    // Chờ cả bản lưu để ticket đã điều tra không chớp qua màn "chưa điều tra".
    Promise.all([loadThread(id), open(id)]).then(
      // Đọc lại mà hỏng thì giữ chuỗi đang xem.
      ([t]) => alive && setThread((old) => (old?.state === "ready" && t.state !== "ready" && t.state !== "missing" ? old : t)),
      () => alive && setThread((old) => old ?? { state: "error" }));
    loadNotes(id).then((n) => alive && n && setNotes(n), () => {});
    return () => { alive = false; };
  }, [id, attempt, open, version]);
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
  const toggle = closed ? () => {
    setClosed(id, !isClosed);
    if (!isClosed && !main) notify.success("Ticket closed", "Find it under Filters, Closed. Nothing changes in your mailbox.");
  } : undefined;
  const first = thread.mails[0];
  const find = () => {
    startFind(id);
    // Màn hẹp không có cột trợ lý cố định: mở khung trượt. Màn rộng thì mở lại cột nếu đang thu gọn.
    if (!window.matchMedia("(min-width: 1280px)").matches) setChatOpen(true);
    else hideChat(false);
  };
  const chat = <TicketChat id={id} investigated={status === "done"} onInvestigate={status === "new" ? () => { setChatOpen(false); investigate(id); } : undefined} />;
  return (
    <>
    <div className="relative min-w-0 flex-1 overflow-y-auto">
      <div className={`mx-auto max-w-[880px] px-4 pt-5 pb-10 sm:px-7 ${hidden ? "xl:pr-16" : ""}`}>
        {main && <Link href="/" className="mb-3 inline-block text-[13px] font-medium text-[#0b68cb] lg:hidden">Back to all cases</Link>}
        <header className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="min-w-0 flex-1">
            <Title className="text-[18px] leading-snug font-semibold break-words text-[#0f1d3a]">{thread.subject}</Title>
            {/* Ticket chưa điều tra đã hiện thư kèm người gửi và giờ, nên không lặp lại ở đây. */}
            {status !== "new" && first && <p className="mt-1 text-[13px] break-words text-neutral-600"><SourceIcon source="gmail" size={13} className="mr-1.5 inline align-[-2px]" />{SOURCES.gmail.name}, from {first.name}, {shortDate(first.at)} at {clock(first.at)}{isClosed && <span className="ml-1.5 rounded-md bg-[#edf0f4] px-1.5 py-0.5 text-[12px] font-medium text-neutral-700">Closed</span>}</p>}
            {status === "new" && isClosed && <span className="mt-1 inline-block rounded-md bg-[#edf0f4] px-1.5 py-0.5 text-[12px] font-medium text-neutral-700">Closed</span>}
          </div>
          {/* Một nút chính theo trạng thái; phần còn lại nằm trong menu ba chấm. */}
          <div className="flex shrink-0 flex-wrap items-center gap-1.5">
            {status === "new" && <Button onClick={() => investigate(id)}>Investigate</Button>}
            <Button variant={status === "done" ? "default" : "outline"} className={status === "done" ? "" : "bg-white"} onClick={() => setReplying(true)}>Reply</Button>
            {status === "done" && toggle && <Button variant="outline" className="bg-white" disabled={!!saving} onClick={toggle}>{isClosed ? "Reopen" : "Close ticket"}</Button>}
            <TicketMenu status={status} closed={isClosed} saving={!!saving} onToggle={toggle} onAsk={() => setChatOpen(true)} onRerun={() => investigate(id)} onDelete={() => forget(id)} />
            {/* Cột trợ lý đang thu gọn: nút mở lại nằm ở góc phải. Không đặt `top` để nó giữ đúng độ cao của hàng nút này. */}
            {hidden && <Button variant="outline" size="icon" aria-label="Show the assistant" title="Show the assistant" onClick={() => hideChat(false)} className="absolute right-5 hidden bg-white text-[#0077d6] xl:inline-flex"><Sparkles className="size-4" /></Button>}
          </div>
        </header>
        {status === "new" && <div className="mt-5 border-t border-[#e3eaf2] pt-5"><MailList mails={thread.mails} notes={notes} /></div>}
        {run?.status === "running" && <div className="mt-5"><SearchProgress run={run} onCancel={() => forget(id)} /></div>}
        {run?.status === "done" && <CaseResults id={id} run={run} subject={thread.subject} contact={first?.name ?? "the customer"} opened={first?.at ?? ""} onRerun={() => investigate(id)} onFind={find} />}
      </div>
    </div>
      <ReplyDialog id={id} open={replying} onClose={() => setReplying(false)} thread={thread} notes={notes} suggestion={run?.status === "done" ? (run.draft ?? run.analysis?.reply) : undefined} check={run?.status === "done" && run.analysis ? (text) => draftIssues(text, run.analysis!.records) : undefined} closed={isClosed} onClosed={toggle} onSent={() => setAttempt((n) => n + 1)} onNote={() => loadNotes(id).then((n) => n && setNotes(n), () => {})} />
      {!hidden && (
        <aside aria-label="Assistant" className="hidden w-[340px] shrink-0 border-l border-[#dbe4ee] bg-[#f8fafd] xl:block">
          <TicketChat id={id} investigated={status === "done"} onInvestigate={status === "new" ? () => investigate(id) : undefined} onCollapse={() => hideChat(true)} />
        </aside>
      )}
      <Sheet open={chatOpen} onOpenChange={setChatOpen} className="bg-[#f8fafd] text-[14px]">
        <SheetTitle className="sr-only">Assistant</SheetTitle>
        {chat}
      </Sheet>
    </>
  );
}
